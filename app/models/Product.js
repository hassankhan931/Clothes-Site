import "server-only";
import { ObjectId } from "mongodb";
import { getDatabase } from "../lib/mongodb";
import { getProductImageUrls } from "../lib/product-validation";
import {
  buildProductSearchFilter,
  rankProductSearchResults,
} from "../lib/product-search.mjs";
import { products as legacyProducts } from "../../data/products";

const globalForProducts = globalThis;
const COLLECTION_PROMISE_KEY = "__kCollectionProductsCollectionPromise";
const LEGACY_SEED_ID = "system:legacy-products-v1";

function isDuplicateKey(error) {
  return error?.code === 11000;
}

function seedDocument(product) {
  const hasSalePrice =
    Number.isFinite(product.oldPrice) && product.oldPrice > product.price;

  return {
    legacyId: product.id,
    slug: product.slug,
    name: product.name || product.title || "",
    description: product.description || "",
    category:
      product.category === "un-sticthed" ? "unstitched" : product.category,
    fabric: product.fabric || "",
    images: product.image ? [product.image] : [],
    price: hasSalePrice ? product.oldPrice : product.price,
    salePrice: hasSalePrice ? product.price : null,
    oldPrice: hasSalePrice ? null : product.oldPrice || null,
    sizes: Array.isArray(product.sizes) ? product.sizes : [],
    colors: Array.isArray(product.colors) ? product.colors : [],
    stock: null,
    featured: product.badge === "Bestseller",
    badge: product.badge || "",
    status: "active",
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

async function seedLegacyCatalog(collection) {
  const marker = await collection.findOne({ _id: LEGACY_SEED_ID });
  if (marker?.state === "complete") return;

  await collection.updateOne(
    { _id: LEGACY_SEED_ID },
    {
      $setOnInsert: {
        kind: "system",
        state: "running",
        createdAt: new Date(),
      },
    },
    { upsert: true },
  );

  for (const product of legacyProducts) {
    try {
      await collection.updateOne(
        { legacyId: product.id },
        { $setOnInsert: seedDocument(product) },
        { upsert: true },
      );
    } catch (error) {
      if (!isDuplicateKey(error)) throw error;
    }
  }

  await collection.updateOne(
    { _id: LEGACY_SEED_ID },
    { $set: { state: "complete", completedAt: new Date() } },
  );
}

export async function getProductsCollection() {
  if (!globalForProducts[COLLECTION_PROMISE_KEY]) {
    const collectionPromise = (async () => {
      const database = await getDatabase();
      const collection = database.collection("products");
      await collection.createIndex(
        { slug: 1 },
        { unique: true, name: "product_slug_unique" },
      );
      await collection.createIndex(
        { legacyId: 1 },
        { unique: true, sparse: true, name: "product_legacy_id_unique" },
      );
      await collection.createIndex(
        { status: 1, category: 1, updatedAt: -1 },
        { name: "product_status_category_updated" },
      );
      await seedLegacyCatalog(collection);
      return collection;
    })();

    globalForProducts[COLLECTION_PROMISE_KEY] = collectionPromise;
    void collectionPromise.catch(() => {
      if (globalForProducts[COLLECTION_PROMISE_KEY] === collectionPromise) {
        delete globalForProducts[COLLECTION_PROMISE_KEY];
      }
    });
  }

  return globalForProducts[COLLECTION_PROMISE_KEY];
}

export function serializeProduct(product, includeInventory = false) {
  if (!product) return null;
  const images = getProductImageUrls(product);

  const publicProduct = {
    id: product._id.toString(),
    slug: product.slug,
    name: product.name || product.title || "",
    description: product.description,
    category: product.category,
    fabric: product.fabric || "",
    image: images[0] || "",
    images,
    price: product.salePrice ?? product.price,
    oldPrice: product.salePrice != null ? product.price : product.oldPrice,
    sizes: product.sizes || [],
    colors: product.colors || [],
    featured: Boolean(product.featured),
    badge: product.badge || "",
    inStock: product.stock == null || product.stock > 0,
    status: product.status,
  };

  if (includeInventory) {
    return {
      ...publicProduct,
      regularPrice: product.price,
      salePrice: product.salePrice ?? null,
      stock: product.stock,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }

  return publicProduct;
}

export async function listProducts({
  includeInactive = false,
  query = "",
  category = "",
  status = "",
  limit = 100,
  skip = 0,
} = {}) {
  const collection = await getProductsCollection();
  const filter = { kind: { $ne: "system" } };

  if (!includeInactive) filter.status = "active";
  else if (status) filter.status = status;
  if (Array.isArray(category) && category.length) {
    filter.category = { $in: category };
  } else if (category) {
    filter.category = category;
  }
  if (query) {
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { name: { $regex: escapedQuery, $options: "i" } },
      { slug: { $regex: escapedQuery, $options: "i" } },
      { category: { $regex: escapedQuery, $options: "i" } },
    ];
  }

  return collection
    .find(filter)
    .sort({ updatedAt: -1 })
    .skip(skip)
    .limit(limit)
    .toArray();
}

export async function searchProducts(query, { limit = 12 } = {}) {
  const filter = buildProductSearchFilter(query);
  if (!filter) return [];

  const collection = await getProductsCollection();
  const candidates = await collection
    .find(filter, {
      projection: {
        name: 1,
        title: 1,
        slug: 1,
        description: 1,
        category: 1,
        subcategory: 1,
        subCategory: 1,
        fabric: 1,
        colors: 1,
        sizes: 1,
        badge: 1,
        tags: 1,
        keywords: 1,
        image: 1,
        images: 1,
        price: 1,
        salePrice: 1,
        oldPrice: 1,
        featured: 1,
        stock: 1,
        status: 1,
      },
    })
    .limit(250)
    .toArray();

  const safeLimit = Math.min(Math.max(Number.isInteger(limit) ? limit : 12, 1), 20);
  return rankProductSearchResults(candidates, query).slice(0, safeLimit);
}

export async function countProducts({ includeInactive = false } = {}) {
  const collection = await getProductsCollection();
  const filter = { kind: { $ne: "system" } };
  if (!includeInactive) filter.status = "active";
  return collection.countDocuments(filter);
}

export async function findProductByIdOrSlug(value) {
  const collection = await getProductsCollection();
  const filter = ObjectId.isValid(value)
    ? { _id: new ObjectId(value), kind: { $ne: "system" } }
    : { slug: value, kind: { $ne: "system" } };
  return collection.findOne(filter);
}

export async function findProductsByIds(ids) {
  const objectIds = [
    ...new Set(ids.filter((id) => typeof id === "string" && ObjectId.isValid(id))),
  ].map((id) => new ObjectId(id));
  if (!objectIds.length) return [];

  const collection = await getProductsCollection();
  return collection
    .find({
      _id: { $in: objectIds },
      status: "active",
      kind: { $ne: "system" },
    })
    .toArray();
}

export async function insertProduct(product) {
  const collection = await getProductsCollection();
  const now = new Date();
  const document = {
    ...product,
    createdAt: now,
    updatedAt: now,
  };
  const result = await collection.insertOne(document);
  return collection.findOne({ _id: result.insertedId });
}

export async function updateProductById(id, updates) {
  if (!ObjectId.isValid(id)) return null;

  const collection = await getProductsCollection();
  const result = await collection.findOneAndUpdate(
    { _id: new ObjectId(id), kind: { $ne: "system" } },
    { $set: { ...updates, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
  return result;
}

export async function deleteProductById(id) {
  if (!ObjectId.isValid(id)) return null;

  const collection = await getProductsCollection();
  return collection.deleteOne({
    _id: new ObjectId(id),
    kind: { $ne: "system" },
  });
}
