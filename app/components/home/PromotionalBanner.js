import Image from "../../lib/next-image";
import Container from "../common/Container";
import Reveal from "../common/Reveal";
import Button from "../common/Button";

const CAMPAIGN_IMAGE =
  "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1800&q=90";

export default function PromotionalBanner() {
  return (
    <section
      aria-label="Seasonal fashion collection"
      className="py-12 sm:py-16 lg:py-24"
    >
      <Container>
        <Reveal>
          <div className="grid overflow-hidden bg-[#F5F0E8] lg:grid-cols-[0.85fr_1.15fr]">
            {/* Editorial Content */}
            <div className="relative order-2 flex flex-col justify-center px-7 py-12 sm:px-12 sm:py-16 lg:order-1 lg:px-16 xl:px-20">
              <span className="mb-7 flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.3em] text-[#B98E86]">
                <span className="h-px w-8 bg-[#B98E86]" />
                K.COLLECTION
              </span>

              <h2 className="max-w-lg font-serif text-4xl font-normal leading-[1.12] tracking-tight text-[#49372D] sm:text-5xl lg:text-6xl xl:text-7xl">
                {` ${" "} `}
                Discover your
                <span className="mt-1 block italic text-[#B98E86]">
                  timeless style.
                </span>
              </h2>

              <p className="mt-6 max-w-sm text-sm leading-7 text-[#49372D]/70 sm:text-base">
                Explore thoughtfully curated pieces, beautiful silhouettes and
                effortless elegance designed to make every moment special.
              </p>

              <div className="mt-9">
                <Button href="/shop">Explore The Shop</Button>
              </div>

              <div className="mt-12 flex items-center gap-4 border-t border-[#B98E86]/30 pt-5">
                <span className="font-serif text-2xl italic text-[#B98E86]">
                  É.
                </span>
                <span className="text-[9px] uppercase tracking-[0.25em] text-[#49372D]/60">
                  Elegance in every detail
                </span>
              </div>
            </div>

            {/* Fashion Campaign Image */}
            <div className="relative order-1 min-h-[320px] overflow-hidden sm:min-h-[440px] lg:order-2 lg:min-h-[600px]">
              <Image
                src={CAMPAIGN_IMAGE}
                alt="Elegant contemporary women's fashion editorial"
                fill
                priority
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="object-cover object-center transition-transform duration-1000 hover:scale-[1.04]"
              />

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#49372D]/20 via-transparent to-transparent"
              />

              <span className="absolute bottom-6 right-6 border border-white/70 px-4 py-2 text-[9px] uppercase tracking-[0.25em] text-white sm:bottom-9 sm:right-9">
                Best Details
              </span>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
