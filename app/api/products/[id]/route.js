import { ObjectId } from "mongodb";
import { requireAdmin } from "../../../lib/admin-auth";
import {
  authFailure,
  authJson,
} from "../../../lib/auth-response";
import {
  deleteProductById,
  findProductByIdOrSlug,
  serializeProduct,
  updateProductById,
} from "../../../models/Product";
import {
  getProductImageUrls,
  validateProductInput,
} from "../../../lib/product-validation";

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    const product = await findProductByIdOrSlug(id);
    if (!product || product.status !== "active") {
      return authJson({ error: "Product not found." }, 404);
    }

    return authJson({ product: serializeProduct(product) });
  } catch (error) {
    return authFailure(error, "Unable to load this product right now.");
  }
}

export async function PUT(request, { params }) {
  return updateProduct(request, params);
}

export async function PATCH(request, { params }) {
  return updateProduct(request, params);
}

async function updateProduct(request, paramsPromise) {
  try {
    const access = await requireAdmin();
    if (access.error) return access.error;

    const { id } = await paramsPromise;
    if (!ObjectId.isValid(id)) {
      return authJson({ error: "Invalid product ID." }, 400);
    }

    const existing = await findProductByIdOrSlug(id);
    if (!existing) return authJson({ error: "Product not found." }, 404);

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return authJson({ error: "Product details must be valid JSON." }, 400);
    }
    const validated = validateProductInput({
      name: existing.name,
      slug: existing.slug,
      description: existing.description,
      category: existing.category,
      images: getProductImageUrls(existing),
      fabric: existing.fabric || "",
      price: existing.price,
      salePrice: existing.salePrice,
      sizes: existing.sizes,
      colors: existing.colors,
      stock: existing.stock,
      featured: existing.featured,
      status: existing.status,
      badge: existing.badge,
      ...body,
    });
    if (validated.error) return authJson({ error: validated.error }, 400);

    const product = await updateProductById(id, validated.value);
    if (!product) return authJson({ error: "Product not found." }, 404);
    return authJson({ product: serializeProduct(product, true) });
  } catch (error) {
    if (error?.code === 11000) {
      return authJson({ error: "A product with this slug already exists." }, 409);
    }
    return authFailure(error, "Unable to update the product right now.");
  }
}

export async function DELETE(_request, { params }) {
  try {
    const access = await requireAdmin();
    if (access.error) return access.error;

    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return authJson({ error: "Invalid product ID." }, 400);
    }

    const result = await deleteProductById(id);
    if (result?.deletedCount !== 1) {
      return authJson({ error: "Product not found." }, 404);
    }

    return authJson({ message: "Product deleted successfully." });
  } catch (error) {
    return authFailure(error, "Unable to delete the product right now.");
  }
}
