"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAuth } from "./AuthContext";
import {
  isValidBagQuantity,
  MAX_BAG_QUANTITY,
} from "../app/lib/commerce-validation.mjs";

const CommerceContext = createContext(null);
const EMPTY_ITEMS = [];

async function readCommerceResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.commerce) {
    throw new Error(data.error || "Unable to update your saved items.");
  }
  return data.commerce;
}

export function CommerceProvider({ children }) {
  const { user, status: authStatus, sessionError } = useAuth();
  const userId = authStatus === "authenticated" ? user?._id : null;
  const [commerceByUser, setCommerceByUser] = useState({});
  const [reloadVersion, setReloadVersion] = useState(0);
  const requestVersion = useRef(0);
  const mutationQueue = useRef(Promise.resolve());
  const currentUserId = useRef(userId);

  useEffect(() => {
    currentUserId.current = userId;
  }, [userId]);

  useEffect(() => {
    const requestId = ++requestVersion.current;
    if (authStatus !== "authenticated" || !userId) return undefined;

    const controller = new AbortController();
    fetch("/api/account/commerce", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.commerce) {
          throw new Error(data.error || "Unable to load your saved items.");
        }
        return data.commerce;
      })
      .then((commerce) => {
        if (requestId !== requestVersion.current) return;
        setCommerceByUser((current) => ({
          ...current,
          [userId]: {
            bag: commerce.bag,
            wishlist: commerce.wishlist,
            loading: false,
            loadError: "",
            error: "",
          },
        }));
      })
      .catch((loadFailure) => {
        if (
          requestId !== requestVersion.current ||
          loadFailure.name === "AbortError"
        ) {
          return;
        }
        setCommerceByUser((current) => ({
          ...current,
          [userId]: {
            ...current[userId],
            bag: current[userId]?.bag || EMPTY_ITEMS,
            wishlist: current[userId]?.wishlist || EMPTY_ITEMS,
            loading: false,
            loadError:
              loadFailure.message || "Unable to load your saved items.",
          },
        }));
      });

    return () => {
      controller.abort();
      requestVersion.current += 1;
    };
  }, [authStatus, userId, reloadVersion]);

  const accountCommerce = userId ? commerceByUser[userId] : null;
  const visibleBag = accountCommerce?.bag || EMPTY_ITEMS;
  const visibleWishlist = accountCommerce?.wishlist || EMPTY_ITEMS;
  const loading =
    authStatus === "loading" ||
    (authStatus === "authenticated" &&
      (!accountCommerce || accountCommerce.loading));
  const loadError = accountCommerce?.loadError || "";
  const error = accountCommerce?.error || "";

  const mutate = useCallback(
    (operation) => {
      if (authStatus !== "authenticated" || !userId) {
        const authError = new Error("Sign in to save items to your account.");
        return Promise.reject(authError);
      }

      if (!accountCommerce || accountCommerce.loading || loadError) {
        return Promise.reject(
          new Error(loadError || "Your saved items are still loading."),
        );
      }

      const request = mutationQueue.current.catch(() => {}).then(async () => {
        if (currentUserId.current !== userId) {
          throw new Error("Your sign-in changed. Reload your saved items.");
        }

        const response = await fetch("/api/account/commerce", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(operation),
        });
        const commerce = await readCommerceResponse(response);
        setCommerceByUser((current) => ({
          ...current,
          [userId]: {
            bag: commerce.bag,
            wishlist: commerce.wishlist,
            loading: false,
            loadError: "",
            error: "",
          },
        }));
        return commerce;
      });

      mutationQueue.current = request.catch(() => {});
      return request.catch((mutationError) => {
        setCommerceByUser((current) => ({
          ...current,
          [userId]: {
            ...current[userId],
            error:
              mutationError.message || "Unable to update your saved items.",
          },
        }));
        throw mutationError;
      });
    },
    [authStatus, userId, accountCommerce, loadError],
  );

  const addToCart = useCallback(
    (product, quantity = 1) =>
      mutate({
        action: "addToBag",
        productId: product.id,
        quantity,
        selectedSize: product.selectedSize || "",
        selectedColor: product.selectedColor || null,
      }),
    [mutate],
  );

  const removeFromCart = useCallback(
    (productId) => mutate({ action: "removeFromBag", productId }),
    [mutate],
  );

  const setQuantity = useCallback(
    (productId, quantity) => {
      if (!isValidBagQuantity(quantity, { allowZero: true })) {
        return Promise.reject(
          new Error(`Bag quantity must be between 0 and ${MAX_BAG_QUANTITY}.`),
        );
      }
      return mutate({ action: "setBagQuantity", productId, quantity });
    },
    [mutate],
  );

  const toggleWishlist = useCallback(
    (product) => {
      const alreadySaved = visibleWishlist.some(
        (savedProduct) => savedProduct.id === product.id,
      );
      return mutate({
        action: alreadySaved ? "removeFromWishlist" : "addToWishlist",
        productId: product.id,
      });
    },
    [mutate, visibleWishlist],
  );

  const isInWishlist = useCallback(
    (productId) =>
      visibleWishlist.some((product) => product.id === productId),
    [visibleWishlist],
  );
  const retry = useCallback(() => {
    if (!userId) return;
    setCommerceByUser((current) => ({
      ...current,
      [userId]: {
        ...current[userId],
        loading: true,
        loadError: "",
      },
    }));
    setReloadVersion((version) => version + 1);
  }, [userId]);
  const clearError = useCallback(() => {
    if (!userId) return;
    setCommerceByUser((current) => ({
      ...current,
      [userId]: { ...current[userId], error: "" },
    }));
  }, [userId]);

  const value = useMemo(
    () => ({
      bag: visibleBag,
      wishlist: visibleWishlist,
      loading,
      loadError,
      error,
      authError: sessionError,
      authStatus,
      authenticated: authStatus === "authenticated",
      retry,
      clearError,
      addToCart,
      removeFromCart,
      setQuantity,
      toggleWishlist,
      isInWishlist,
      subtotal: visibleBag.reduce(
        (total, item) => total + item.product.price * item.quantity,
        0,
      ),
    }),
    [
      visibleBag,
      visibleWishlist,
      loading,
      loadError,
      error,
      sessionError,
      authStatus,
      retry,
      clearError,
      addToCart,
      removeFromCart,
      setQuantity,
      toggleWishlist,
      isInWishlist,
    ],
  );

  return (
    <CommerceContext.Provider value={value}>
      {children}
    </CommerceContext.Provider>
  );
}

export function useCommerce() {
  const context = useContext(CommerceContext);
  if (!context) {
    throw new Error("CommerceProvider is required to use saved items.");
  }
  return context;
}
