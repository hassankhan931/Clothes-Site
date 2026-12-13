import { ObjectId } from "mongodb";
import { getCurrentUserRecord } from "../../../lib/auth";
import {
  authFailure,
  authJson,
  readAuthJson,
} from "../../../lib/auth-response";
import {
  isValidBagQuantity,
  MAX_BAG_QUANTITY,
} from "../../../lib/commerce-validation.mjs";
import {
  addItemToUserBag,
  addProductToUserWishlist,
  removeItemFromUserBag,
  removeProductFromUserWishlist,
  setUserBagQuantity,
} from "../../../models/User";
import {
  findProductByIdOrSlug,
  findProductsByIds,
  serializeProduct,
} from "../../../models/Product";

const DEFAULT_SIZES = ["XS", "S", "M", "L", "XL"];

function isValidProductId(value) {
  return typeof value === "string" && ObjectId.isValid(value);
}

async function serializeCommerce(user) {
  const bag = Array.isArray(user.bag) ? user.bag : [];
  const wishlist = Array.isArray(user.wishlist) ? user.wishlist : [];
  const productIds = [
    ...new Set(
      [...bag.map((item) => item?.productId), ...wishlist].filter(
        isValidProductId,
      ),
    ),
  ];
  const products = await findProductsByIds(productIds);
  const productsById = new Map(
    products.map((product) => [
      product._id.toString(),
      serializeProduct(product),
    ]),
  );

  return {
    bag: bag.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const product = productsById.get(item?.productId);
      if (
        !product ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > MAX_BAG_QUANTITY
      ) {
        return [];
      }

      return [{
        product: {
          ...product,
          selectedSize:
            typeof item.selectedSize === "string" ? item.selectedSize : "",
          selectedColor:
            item.selectedColor &&
            typeof item.selectedColor.name === "string"
              ? item.selectedColor
              : null,
        },
        quantity: item.quantity,
      }];
    }),
    wishlist: [
      ...new Set(wishlist.filter(isValidProductId)),
    ].flatMap((productId) => {
      const product = productsById.get(productId);
      return product ? [product] : [];
    }),
  };
}

function validateSelectedOptions(product, body) {
  const selectedSize =
    typeof body.selectedSize === "string" ? body.selectedSize.trim() : "";
  const availableSizes =
    Array.isArray(product.sizes) && product.sizes.length
      ? product.sizes
      : DEFAULT_SIZES;

  if (
    selectedSize.length > 10 ||
    (selectedSize && !availableSizes.includes(selectedSize))
  ) {
    return { error: "Choose a valid product size." };
  }

  let selectedColor = null;
  if (body.selectedColor != null) {
    const colorName =
      typeof body.selectedColor === "object" &&
      !Array.isArray(body.selectedColor) &&
      typeof body.selectedColor.name === "string"
        ? body.selectedColor.name.trim()
        : "";
    const productColor = Array.isArray(product.colors)
      ? product.colors.find((color) => color.name === colorName)
      : null;

    if (!productColor || colorName.length > 50) {
      return { error: "Choose a valid product color." };
    }

    selectedColor = {
      name: productColor.name,
      hex: productColor.hex,
    };
  }

  return { value: { selectedSize, selectedColor } };
}

async function getActiveProduct(productId) {
  if (!isValidProductId(productId)) return null;
  const product = await findProductByIdOrSlug(productId);
  return product?.status === "active" ? product : null;
}

export async function GET() {
  try {
    const user = await getCurrentUserRecord();
    if (!user) {
      return authJson({ error: "Sign in to access your saved items." }, 401);
    }
    return authJson({ commerce: await serializeCommerce(user) });
  } catch (error) {
    return authFailure(error, "Unable to load your saved items right now.");
  }
}

export async function POST(request) {
  try {
    const user = await getCurrentUserRecord();
    if (!user) {
      return authJson({ error: "Sign in to update your saved items." }, 401);
    }

    const parsed = await readAuthJson(request);
    if (parsed.error) return parsed.error;
    const body = parsed.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return authJson({ error: "A saved-item action is required." }, 400);
    }
    if (!isValidProductId(body.productId)) {
      return authJson({ error: "Choose a valid product." }, 400);
    }

    let updatedUser;
    if (body.action === "addToBag") {
      const quantity = body.quantity ?? 1;
      if (
        !isValidBagQuantity(quantity)
      ) {
        return authJson(
          {
            error: `Bag quantity must be between 1 and ${MAX_BAG_QUANTITY}.`,
          },
          400,
        );
      }

      const product = await getActiveProduct(body.productId);
      if (!product) {
        return authJson({ error: "This product is no longer available." }, 404);
      }

      const options = validateSelectedOptions(product, body);
      if (options.error) return authJson({ error: options.error }, 400);

      updatedUser = await addItemToUserBag(user._id.toString(), {
        productId: product._id.toString(),
        quantity,
        ...options.value,
      });
    } else if (body.action === "setBagQuantity") {
      if (
        !isValidBagQuantity(body.quantity, { allowZero: true })
      ) {
        return authJson(
          {
            error: `Bag quantity must be between 0 and ${MAX_BAG_QUANTITY}.`,
          },
          400,
        );
      }
      updatedUser = await setUserBagQuantity(
        user._id.toString(),
        body.productId,
        body.quantity,
      );
    } else if (body.action === "removeFromBag") {
      updatedUser = await removeItemFromUserBag(
        user._id.toString(),
        body.productId,
      );
    } else if (body.action === "addToWishlist") {
      const product = await getActiveProduct(body.productId);
      if (!product) {
        return authJson({ error: "This product is no longer available." }, 404);
      }
      updatedUser = await addProductToUserWishlist(
        user._id.toString(),
        product._id.toString(),
      );
    } else if (body.action === "removeFromWishlist") {
      updatedUser = await removeProductFromUserWishlist(
        user._id.toString(),
        body.productId,
      );
    } else {
      return authJson({ error: "Choose a valid saved-item action." }, 400);
    }

    if (!updatedUser) {
      return authJson({ error: "Your account could not be found." }, 404);
    }

    return authJson({ commerce: await serializeCommerce(updatedUser) });
  } catch (error) {
    return authFailure(error, "Unable to update your saved items right now.");
  }
}
