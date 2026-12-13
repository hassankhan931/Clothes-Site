import {
  authFailure,
  authJson,
  readAuthJson,
} from "../../lib/auth-response";
import { requireAdmin } from "../../lib/admin-auth";
import { validateProductInput } from "../../lib/product-validation";
import {
  insertProduct,
  listProducts,
  serializeProduct,
} from "../../models/Product";
import { categories } from "../../../data/categories";

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const includeInactive = url.searchParams.get("includeInactive") === "1";
    let isAdmin = false;

    if (includeInactive) {
      const access = await requireAdmin();
      if (access.error) return access.error;
      isAdmin = true;
    }

    const requestedLimit = Number.parseInt(
      url.searchParams.get("limit") || "100",
      10,
    );
    const requestedSkip = Number.parseInt(url.searchParams.get("skip") || "0", 10);
    const limit = Math.min(
      Math.max(Number.isFinite(requestedLimit) ? requestedLimit : 100, 1),
      100,
    );
    const skip = Math.max(Number.isFinite(requestedSkip) ? requestedSkip : 0, 0);
    const requestedCategory = (url.searchParams.get("category") || "").slice(
      0,
      80,
    );
    const matchingCategory = categories.find(
      (category) =>
        category.id === requestedCategory ||
        category.legacyIds?.includes(requestedCategory) ||
        category.productCategories?.includes(requestedCategory),
    );
    const products = await listProducts({
      includeInactive: isAdmin,
      query: isAdmin ? (url.searchParams.get("q") || "").slice(0, 100) : "",
      category: matchingCategory?.productCategories || requestedCategory,
      status: isAdmin ? url.searchParams.get("status") || "" : "",
      limit: limit + 1,
      skip,
    });
    const hasMore = products.length > limit;
    products.length = Math.min(products.length, limit);

    return authJson({
      products: products.map((product) =>
        serializeProduct(product, isAdmin),
      ),
      page: { limit, skip, hasMore },
    });
  } catch (error) {
    return authFailure(error, "Unable to load products right now.");
  }
}

export async function POST(request) {
  try {
    const access = await requireAdmin();
    if (access.error) return access.error;

    const parsed = await readAuthJson(request);
    if (parsed.error) return parsed.error;
    const validated = validateProductInput(parsed.body);
    if (validated.error) return authJson({ error: validated.error }, 400);

    const product = await insertProduct(validated.value);
    return authJson(
      { product: serializeProduct(product, true) },
      201,
    );
  } catch (error) {
    if (error?.code === 11000) {
      return authJson({ error: "A product with this slug already exists." }, 409);
    }
    return authFailure(error, "Unable to create the product right now.");
  }
}

