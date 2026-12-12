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

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");
  const [sessionError, setSessionError] = useState("");
  const requestVersion = useRef(0);

  useEffect(() => {
    const currentRequest = ++requestVersion.current;
    const controller = new AbortController();

    fetch("/api/auth/me", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => ({
        response,
        data: await response.json().catch(() => ({})),
      }))
      .then(({ response, data }) => {
        if (currentRequest !== requestVersion.current) return;

        if (response.status === 401) {
          setUser(null);
          setStatus("unauthenticated");
          setSessionError("");
          return;
        }

        if (!response.ok || !data.user) {
          throw new Error(data.error || "Unable to check your sign-in status.");
        }

        setUser(data.user);
        setStatus("authenticated");
        setSessionError("");
      })
      .catch((error) => {
        if (
          currentRequest !== requestVersion.current ||
          error.name === "AbortError"
        ) {
          return;
        }

        setUser(null);
        setStatus("error");
        setSessionError(error.message || "Unable to check your sign-in status.");
      });

    return () => {
      controller.abort();
      requestVersion.current += 1;
    };
  }, []);

  const setAuthenticatedUser = useCallback((nextUser) => {
    requestVersion.current += 1;
    setUser(nextUser);
    setStatus("authenticated");
    setSessionError("");
  }, []);

  const signOut = useCallback(async () => {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || "Unable to sign out right now.");
    }

    requestVersion.current += 1;
    setUser(null);
    setStatus("unauthenticated");
    setSessionError("");
  }, []);

  const value = useMemo(
    () => ({
      user,
      status,
      sessionError,
      setAuthenticatedUser,
      signOut,
    }),
    [user, status, sessionError, setAuthenticatedUser, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
