import { connection } from "next/server";
import { listProducts, serializeProduct } from "../../models/Product";
import Container from "../common/Container";
import SectionHeading from "../common/SectionHeading";
import ProductGrid from "../products/ProductGrid";

export default async function BestSellers() {
  await connection();
  const bestSellers = (await listProducts({ limit: 100 }))
    .filter((product) => product.featured)
    .slice(0, 4)
    .map((product) => serializeProduct(product));

  return (
    <section
      id="best-sellers"
      aria-labelledby="best-sellers-title"
      className="mt-12 bg-blush/60 py-14 md:mt-20 md:py-20"
    >
      <Container>
        <SectionHeading
          id="best-sellers-title"
          title="Best Sellers"
          subtitle="The pieces our community loves most."
        />
        <ProductGrid products={bestSellers} />
      </Container>
    </section>
  );
}
