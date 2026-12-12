import { authFailure, authJson } from "../../../lib/auth-response";
import { searchProducts, serializeProduct } from "../../../models/Product";

export async function GET(request) {
  try {
    const query = new URL(request.url).searchParams.get("q") || "";
    if (query.length > 120) {
      return authJson(
        { error: "Search terms must be 120 characters or fewer." },
        400,
      );
    }

    const products = await searchProducts(query, { limit: 12 });
    return authJson({
      products: products.map((product) => serializeProduct(product)),
    });
  } catch (error) {
    return authFailure(error, "Unable to search products right now.");
  }
}
