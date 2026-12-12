import { connection } from "next/server";
import { listProducts, serializeProduct } from "../models/Product";
import ShopCatalog from "./ShopCatalog";

export default async function ShopPage() {
  await connection();
  const catalog = await listProducts({ limit: 101 });
  const hasMore = catalog.length > 100;
  const products = catalog.slice(0, 100);

  return (
    <ShopCatalog
      products={products.map((product) => serializeProduct(product))}
      initialHasMore={hasMore}
    />
  );
}
