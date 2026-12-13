"use client";

import { motion } from "framer-motion";
import Image from "../../lib/next-image";
import Link from "../../lib/next-link";
import { categories } from "../../data/categories";
import Container from "../common/Container";
import { ArrowRight } from "../common/Icons";

const EASE = [0.22, 1, 0.36, 1];

export default function CategorySection() {
  return (
    <section
      aria-label="Shop by category"
      className="relative overflow-hidden bg-[#FCFAF6] py-16 sm:py-20 lg:py-28"
    >
      <Container>
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE }}
          className="mb-10 flex flex-col items-center text-center sm:mb-14"
        >
          <span className="mb-4 text-[10px] font-semibold uppercase tracking-[0.35em] text-[#B98E86] sm:text-xs">
            Discover K.COLLECTION
          </span>

          <h2 className="font-serif text-4xl font-normal leading-tight text-[#49372D] sm:text-5xl lg:text-6xl">
            Find Your <span className="italic text-[#B98E86]">Style</span>
          </h2>

          <p className="mt-4 max-w-md text-sm leading-7 text-[#49372D]/65 sm:text-base">
            Explore collections made to bring beauty, comfort and confidence to
            every moment.
          </p>

          <div className="mt-7 h-px w-16 bg-[#B98E86]/60" />
        </motion.div>

        {/* Category Cards */}
        <div className="grid gap-5 md:grid-cols-2 md:gap-7">
          {categories.map((category, i) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 45 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.9,
                delay: i * 0.15,
                ease: EASE,
              }}
            >
              <Link
                href={category.href}
                className="group relative block overflow-hidden bg-[#E8D5D0]"
              >
                {/* Image */}
                <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[5/4] lg:aspect-[4/5] xl:aspect-[5/4]">
                  <Image
                    src={category.image}
                    alt={category.homeImageAlt || category.imageAlt}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover object-center transition-transform duration-[1600ms] ease-out group-hover:scale-[1.06]"
                  />

                  {/* Image Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#241711]/75 via-[#241711]/10 to-transparent transition-opacity duration-700 group-hover:from-[#241711]/85" />

                  {/* Top Number */}
                  <div className="absolute left-5 top-5 flex items-center gap-3 sm:left-7 sm:top-7">
                    <span className="font-serif text-sm italic text-white/90">
                      0{i + 1}
                    </span>
                    <span className="h-px w-8 bg-white/70" />
                    <span className="text-[9px] font-medium uppercase tracking-[0.25em] text-white/85">
                      K.COLLECTION
                    </span>
                  </div>

                  {/* Bottom Content */}
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-7 lg:p-9">
                    <div className="max-w-[80%]">
                      <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.25em] text-[#E8D5D0] sm:text-xs">
                        Explore the collection
                      </p>

                      <h3 className="font-serif text-3xl font-normal leading-tight text-white sm:text-4xl lg:text-5xl">
                        {category.homeName || category.name}
                      </h3>

                      <p className="mt-2 text-xs leading-6 text-white/80 sm:text-sm">
                        {category.tagline}
                      </p>
                    </div>

                    {/* Arrow Circle */}
                    <span className="mb-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/65 text-white transition-all duration-500 group-hover:border-[#E8D5D0] group-hover:bg-[#E8D5D0] group-hover:text-[#49372D] sm:h-14 sm:w-14">
                      <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:-rotate-45" />
                    </span>
                  </div>

                  {/* Hover Border */}
                  <div className="pointer-events-none absolute inset-3 border border-white/0 transition-all duration-700 group-hover:border-white/55 sm:inset-4" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Bottom Note */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.2 }}
          className="mt-10 text-center font-serif text-lg italic text-[#49372D]/65 sm:mt-14 sm:text-xl"
        >
          A little beauty in every detail.
        </motion.p>
      </Container>
    </section>
  );
}
