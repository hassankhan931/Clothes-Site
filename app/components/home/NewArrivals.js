import { connection } from "next/server";
import { listProducts, serializeProduct } from "../../models/Product";
import Container from "../common/Container";
import Reveal from "../common/Reveal";
import Button from "../common/Button";
import ProductGrid from "../products/ProductGrid";

export default async function NewArrivals() {
  await connection();
  const newArrivals = (await listProducts({ limit: 100 }))
    .filter((product) => product.badge === "New")
    .slice(0, 4)
    .map((product) => serializeProduct(product));

  return (
    <section
      id="new-arrivals"
      aria-labelledby="new-arrivals-title"
      className="relative overflow-hidden bg-[#F5F0E8] py-16 sm:py-20 lg:py-28"
    >
      <Container>
        {/* Editorial Section Header */}
        <Reveal className="mb-10 sm:mb-14 lg:mb-16">
          <div className="flex flex-col items-center text-center">
            <span className="mb-4 inline-flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.35em] text-[#B98E86] sm:text-xs">
              <span className="h-px w-7 bg-[#B98E86]/60" />
              Freshly Picked
              <span className="h-px w-7 bg-[#B98E86]/60" />
            </span>

            <h2
              id="new-arrivals-title"
              className="font-serif text-[2.7rem] font-normal leading-[1.08] tracking-tight text-[#49372D] sm:text-5xl lg:text-6xl"
            >
              New <span className="italic text-[#B98E86]">Arrivals</span>
            </h2>

            <p className="mt-4 max-w-md text-[13px] leading-7 text-[#49372D]/65 sm:text-sm sm:leading-7">
              Discover the latest styles, thoughtfully chosen to make every
              moment feel a little more beautiful.
            </p>

            <div className="mt-7 h-px w-12 bg-[#B98E86]/70 sm:mt-9" />
          </div>
        </Reveal>

        {/* Product Collection */}
        <div className="relative">
          <div className="mb-5 flex items-center justify-between border-b border-[#49372D]/10 pb-3 sm:mb-7 sm:pb-4">
            <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#49372D]/65 sm:text-[10px]">
              The Latest Edit
            </span>

            <span className="font-serif text-sm italic text-[#B98E86] sm:text-base">
              {String(newArrivals.length).padStart(2, "0")} Pieces
            </span>
          </div>

          <ProductGrid products={newArrivals} />
        </div>

        {/* View All Button */}
        <Reveal className="mt-10 flex flex-col items-center sm:mt-14 lg:mt-16">
          <Button href="/shop" variant="outline">
            View All New Arrivals
          </Button>

          <p className="mt-4 text-center font-serif text-sm italic text-[#49372D]/55">
            Find something you&apos;ll love.
          </p>
        </Reveal>
      </Container>

      {/* Decorative Background Detail */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-20 h-64 w-64 rounded-full bg-[#E8D5D0]/20 blur-3xl sm:h-80 sm:w-80"
      />
    </section>
  );
}
