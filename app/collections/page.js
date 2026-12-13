import Link from "../lib/next-link";
import { categories } from "../../data/categories";
import { getCollection } from "../../data/collections";

export const metadata = {
  title: "Women's Fashion Collections",
  description:
    "Explore K.Collection women's fashion collections, including stitched and unstitched styles for Pakistan.",
  alternates: { canonical: "/collections" },
};

const seasonalCollection = getCollection("seasonal-sale");

// Premium editorial photography
const HERO_IMAGE =
  "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=2200&q=90";

const CATEGORY_IMAGES = [
  "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=90",
  "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=90",
];

function ArrowIcon({ className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
    >
      <path
        d="M4 12h16m-6-6 6 6-6 6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function CollectionsPage() {
  return (
    <main className="overflow-hidden bg-[#FCFAF6] text-[#49372D]">
      {/* INTRODUCTION */}
      <section className="px-5 pb-12 pt-16 text-center sm:px-8 sm:pb-16 sm:pt-24">
        <p className="flex items-center justify-center gap-3 text-[10px] font-medium uppercase tracking-[0.32em] text-[#B98E86] sm:text-xs">
          <span className="h-px w-8 bg-[#B98E86]" />
          The world of DESIGN
          <span className="h-px w-8 bg-[#B98E86]" />
        </p>

        <h1 className="mt-5 font-serif text-5xl font-normal tracking-tight sm:text-6xl md:text-7xl lg:text-[88px]">
          Collections<span className="text-[#B98E86]">.</span>
        </h1>

        <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-[#49372D]/65 sm:text-base">
          Thoughtfully curated pieces, timeless silhouettes and effortless
          elegance. Find the collection that feels unmistakably yours.
        </p>
      </section>

      {/* SEASONAL CAMPAIGN */}
      <section className="mx-auto max-w-[1500px] px-4 sm:px-8 lg:px-12">
        <Link
          href="/shop"
          className="group relative block min-h-[430px] overflow-hidden bg-[#E8D5D0] sm:min-h-[530px] lg:min-h-[620px]"
        >
          {/* Premium campaign image */}
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
            style={{ backgroundImage: `url("${HERO_IMAGE}")` }}
          />

          {/* Cinematic overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#49372D]/80 via-[#49372D]/40 to-transparent" />

          <div className="absolute inset-0 bg-gradient-to-t from-[#49372D]/40 via-transparent to-[#49372D]/10" />

          {/* Content */}
          <div className="relative flex min-h-[430px] items-end px-7 py-12 sm:min-h-[530px] sm:px-12 sm:py-16 lg:min-h-[620px] lg:px-20 lg:py-20">
            <div className="max-w-2xl text-[#FCFAF6]">
              <p className="flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.3em] text-[#FCFAF6]/85 sm:text-xs">
                <span className="h-px w-9 bg-[#FCFAF6]/80" />
                The seasonal edit
              </p>

              <h2 className="mt-5 font-serif text-4xl font-normal leading-[1.08] sm:text-6xl lg:text-7xl">
                {seasonalCollection.title}
              </h2>

              <p className="mt-5 max-w-md text-sm leading-7 text-[#FCFAF6]/85 sm:text-base">
                {seasonalCollection.subtitle}
              </p>

              <span className="mt-9 inline-flex items-center gap-5 border-b border-[#FCFAF6]/70 pb-3 text-xs font-medium uppercase tracking-[0.2em] transition-all duration-300 group-hover:gap-8">
                Explore the Shop
                <ArrowIcon />
              </span>
            </div>

            <span className="absolute right-7 top-7 hidden border border-[#FCFAF6]/50 px-5 py-3 text-[9px] uppercase tracking-[0.25em] text-[#FCFAF6] sm:block lg:right-12 lg:top-12">
              A timeless expression
            </span>
          </div>
        </Link>
      </section>

      {/* CATEGORY INTRODUCTION */}
      <section className="mx-auto max-w-[1500px] px-5 pb-12 pt-20 sm:px-8 sm:pb-16 sm:pt-28 lg:px-12">
        <div className="flex flex-col justify-between gap-5 border-b border-[#B98E86]/30 pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#B98E86]">
              Explore our world
            </p>

            <h2 className="mt-3 font-serif text-4xl font-normal sm:text-5xl lg:text-6xl">
              Find your expression
            </h2>
          </div>

          <p className="max-w-xs text-sm leading-6 text-[#49372D]/65">
            Each collection tells a different story. Discover pieces made to
            become part of yours.
          </p>
        </div>

        {/* CATEGORY GRID */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {categories.map((category, index) => {
            const hasImage = index < 2;

            return (
              <Link
                key={category.id}
                href={category.href}
                className={`group relative flex min-h-[280px] flex-col justify-between overflow-hidden border transition-all duration-500 sm:min-h-[320px] ${
                  hasImage
                    ? "border-transparent text-[#FCFAF6] hover:shadow-[0_20px_50px_-20px_rgba(73,55,45,0.4)]"
                    : "border-[#B98E86]/25 bg-[#F5F0E8] p-7 text-[#49372D] hover:border-[#B98E86] hover:shadow-[0_18px_45px_-30px_rgba(73,55,45,0.35)] sm:p-9"
                }`}
              >
                {/* Background image for first two collections */}
                {hasImage && (
                  <>
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                      style={{
                        backgroundImage: `url("${CATEGORY_IMAGES[index]}")`,
                      }}
                    />

                    {/* Image readability overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#49372D]/85 via-[#49372D]/35 to-[#49372D]/10 transition-opacity duration-500 group-hover:from-[#49372D]/90" />

                    {/* Subtle image tint */}
                    <div className="absolute inset-0 bg-[#B98E86]/10 mix-blend-multiply" />
                  </>
                )}

                {/* Decorative elements for remaining cards */}
                {!hasImage && (
                  <>
                    <div
                      aria-hidden="true"
                      className="absolute -right-12 -top-12 h-48 w-48 rounded-full border border-[#B98E86]/20 transition-transform duration-700 group-hover:scale-125"
                    />

                    <div
                      aria-hidden="true"
                      className="absolute -right-5 -top-5 h-32 w-32 rounded-full bg-[#E8D5D0]/40 blur-2xl"
                    />
                  </>
                )}

                {/* Category number and arrow */}
                <div className="relative z-10 flex items-center justify-between p-7 pb-0 sm:p-9 sm:pb-0">
                  <span
                    className={`text-[10px] font-medium tracking-[0.2em] ${
                      hasImage ? "text-[#FCFAF6]/85" : "text-[#B98E86]"
                    }`}
                  >
                    COLLECTION / 0{index + 1}
                  </span>

                  <span
                    className={`grid h-10 w-10 place-items-center rounded-full border transition-all duration-300 ${
                      hasImage
                        ? "border-[#FCFAF6]/60 text-[#FCFAF6] group-hover:bg-[#FCFAF6] group-hover:text-[#49372D]"
                        : "border-[#B98E86]/40 group-hover:bg-[#B98E86] group-hover:text-[#FCFAF6]"
                    }`}
                  >
                    <ArrowIcon className="h-4 w-4 -rotate-45 transition-transform duration-300 group-hover:rotate-0" />
                  </span>
                </div>

                {/* Category information */}
                <div className="relative z-10 mt-12 p-7 pt-0 sm:p-9 sm:pt-0">
                  <h3 className="font-serif text-3xl font-normal transition-transform duration-300 group-hover:translate-x-1 sm:text-4xl">
                    {category.name}
                  </h3>

                  <p
                    className={`mt-3 max-w-xs text-sm leading-6 ${
                      hasImage ? "text-[#FCFAF6]/85" : "text-[#49372D]/65"
                    }`}
                  >
                    {category.tagline}
                  </p>

                  <span
                    className={`mt-6 inline-block border-b pb-1 text-[9px] font-medium uppercase tracking-[0.22em] ${
                      hasImage
                        ? "border-[#FCFAF6]/75 text-[#FCFAF6]"
                        : "border-[#B98E86] text-[#49372D]"
                    }`}
                  >
                    Discover collection
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
