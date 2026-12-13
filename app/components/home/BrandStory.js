"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

const STORY = {
  eyebrow: "A quieter kind of luxury",
  titleLine1: "Fashion beyond",
  titleLine2: "seasons",
  text: "K.Collection was born from a love of quiet luxury — soft fabrics, considered embroidery and silhouettes that feel as graceful tomorrow as they do today. Every piece is designed to move with you, from the first coffee to the last dance.",
  image:
    "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1200&q=90",
  imageAlt: "Model wearing an elegant luxury fashion ensemble",
};

const PILLARS = [
  {
    number: "01",
    title: "Considered fabrics",
    text: "Breathable chiffon, soft linen and velvet chosen for how they drape and feel.",
    Icon: FabricIcon,
  },
  {
    number: "02",
    title: "Detail in every stitch",
    text: "Delicate hand-finished embroidery and tailoring that elevates the everyday.",
    Icon: NeedleIcon,
  },
  {
    number: "03",
    title: "Delivered with care",
    text: "Complimentary shipping on orders above $100 and easy exchanges.",
    Icon: TruckIcon,
  },
];

export default function BrandStory() {
  const reduceMotion = useReducedMotion();

  const reveal = {
    hidden: {
      opacity: 0,
      y: reduceMotion ? 0 : 35,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0 : 0.75,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  const stagger = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.14,
      },
    },
  };

  return (
    <section
      aria-labelledby="brand-story-title"
      className="relative isolate overflow-hidden bg-[#FCFAF6] py-16 text-[#49372D] sm:py-20 lg:py-28"
    >
      {/* Background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-20 -z-10 h-80 w-80 rounded-full bg-[#E8D5D0]/35 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 bottom-10 -z-10 h-80 w-80 rounded-full bg-[#F5F0E8] blur-3xl"
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Main editorial layout */}
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16 xl:gap-24">
          {/* Left content */}
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="order-2 lg:order-1"
          >
            <motion.p
              variants={reveal}
              className="mb-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#B98E86] sm:text-xs"
            >
              <span className="h-px w-9 bg-[#B98E86]" />
              {STORY.eyebrow}
            </motion.p>

            <motion.h2
              id="brand-story-title"
              variants={reveal}
              className="max-w-xl font-serif text-[clamp(3.2rem,7vw,6.3rem)] font-normal leading-[0.98] tracking-[-0.045em]"
            >
              {STORY.titleLine1}
              <span className="mt-2 block italic text-[#B98E86]">
                {STORY.titleLine2}.
              </span>
            </motion.h2>

            <motion.div
              variants={reveal}
              className="mt-7 h-px w-16 bg-[#B98E86]/70"
            />

            <motion.p
              variants={reveal}
              className="mt-7 max-w-lg text-sm leading-[1.9] text-[#49372D]/75 sm:text-base sm:leading-[2]"
            >
              {STORY.text}
            </motion.p>

            <motion.div variants={reveal} className="mt-9">
              <Link
                href="/about"
                className="group inline-flex min-h-12 items-center justify-center gap-4 border border-[#49372D] px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.17em] transition-all duration-300 hover:bg-[#49372D] hover:text-[#FCFAF6] sm:px-8 sm:text-xs"
              >
                <span>Discover our story</span>

                <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </motion.div>

            {/* Small editorial signature */}
            <motion.div
              variants={reveal}
              className="mt-12 flex items-center gap-4"
            >
              <span className="font-serif text-3xl italic text-[#B98E86]">
                K.
              </span>

              <span className="h-8 w-px bg-[#B98E86]/50" />

              <p className="text-[9px] leading-5 tracking-[0.2em] text-[#49372D]/60">
                STYLE WITH PURPOSE
                <br />
                BEAUTY IN EVERY DETAIL
              </p>
            </motion.div>
          </motion.div>

          {/* Right image composition */}
          <motion.div
            initial={{
              opacity: 0,
              x: reduceMotion ? 0 : 35,
            }}
            whileInView={{
              opacity: 1,
              x: 0,
            }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: reduceMotion ? 0 : 0.9,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="order-1 mx-auto w-full max-w-[570px] lg:order-2"
          >
            <div className="relative px-3 pb-14 pt-3 sm:px-6 sm:pb-16 sm:pt-6">
              {/* Offset border */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-7 top-0 border border-[#B98E86]/60 sm:bottom-9"
              />

              {/* Image */}
              <motion.figure
                whileHover={reduceMotion ? undefined : { y: -5 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="group relative aspect-[4/4.7] overflow-hidden bg-[#E8D5D0]"
              >
                <Image
                  src={STORY.image}
                  alt={STORY.imageAlt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 45vw, 92vw"
                  className="object-cover object-top transition-transform duration-1000 ease-out group-hover:scale-[1.045]"
                />

                {/* Image overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#49372D]/65 via-transparent to-[#49372D]/5" />

                {/* Image caption */}
                <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-[#FCFAF6] sm:p-8">
                  <div>
                    <span className="mb-3 block h-px w-9 bg-[#FCFAF6]" />

                    <p className="font-serif text-2xl italic sm:text-3xl">
                      Thoughtfully made.
                    </p>

                    <p className="mt-1 text-[9px] uppercase tracking-[0.22em] text-[#FCFAF6]/80 sm:text-[10px]">
                      Effortlessly worn.
                    </p>
                  </div>

                  <span className="font-serif text-4xl italic text-[#FCFAF6]/80">
                    K.
                  </span>
                </figcaption>
              </motion.figure>

              {/* Philosophy floating card */}
       
{/* Philosophy card — positioned below the image */}
<motion.div
  initial={{
    opacity: 0,
    y: reduceMotion ? 0 : 20,
  }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true }}
  transition={{
    duration: reduceMotion ? 0 : 0.7,
    delay: 0.2,
    ease: [0.22, 1, 0.36, 1],
  }}
  className="relative ml-auto mt-5 flex w-full max-w-[340px] items-center gap-5 border border-[#B98E86]/30 bg-[#F5F0E8] px-5 py-5 shadow-[0_12px_35px_-20px_rgba(73,55,45,0.25)] sm:mt-6 sm:px-7 sm:py-6"
>
  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#E8D5D0] text-[#49372D]">
    <SpoolIcon className="h-5 w-5" />
  </span>

  <div>
    <p className="text-[9px] font-semibold uppercase tracking-[0.23em] text-[#B98E86]">
      Our philosophy
    </p>

    <p className="mt-1.5 font-serif text-xl leading-tight text-[#49372D] sm:text-2xl">
      Keep the pieces that feel like you.
    </p>
  </div>

  <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-[#B98E86] transition-all duration-500 hover:w-full" />
</motion.div>

          </div>
          </motion.div>
        </div>

        {/* Bottom pillars */}
        <div className="mt-20 border-t border-[#B98E86]/30 pt-10 sm:mt-24 sm:pt-14 lg:mt-28">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-0"
          >
            {PILLARS.map(({ number, title, text, Icon }) => (
              <motion.article
                key={number}
                variants={reveal}
                className="group flex items-start gap-5 border-b border-[#B98E86]/25 pb-7 last:border-0 sm:px-6 sm:first:pl-0 sm:last:pr-0 lg:border-b-0 lg:border-r lg:border-[#B98E86]/35 lg:pb-0 lg:last:border-r-0"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#E8D5D0] text-[#49372D] transition-all duration-300 group-hover:bg-[#49372D] group-hover:text-[#FCFAF6] sm:h-14 sm:w-14">
                  <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold tracking-[0.18em] text-[#B98E86]">
                    {number}
                  </p>

                  <h3 className="mt-2 font-serif text-xl leading-snug sm:text-2xl">
                    {title}
                  </h3>

                  <p className="mt-2 max-w-sm text-xs leading-7 text-[#49372D]/70 sm:text-sm">
                    {text}
                  </p>
                </div>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* Inline icons */

function ArrowRightIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 12h14m-5-5 5 5-5 5"
      />
    </svg>
  );
}

function SpoolIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      className={className}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 5h12M6 19h12M8 5v14M16 5v14M8 8.5l8 2M8 11.5l8 2M8 14.5l8 2"
      />
    </svg>
  );
}

function FabricIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      className={className}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 15c2.5-3 5.5-3 8 0s5.5 3 8 0M6 9c2.5-3 5.5-3 8 0s4.5 2.5 6 .5M4 15l2-6M20 15l.5-5.5"
      />
    </svg>
  );
}

function NeedleIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      className={className}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m18.5 5.5-13 13M16.5 4.5a2.1 2.1 0 0 1 3 3l-1 1-3-3 1-1ZM8.5 15.5c-2.5 1-4.5-.5-4-3s3.5-3.5 6-2"
      />
    </svg>
  );
}

function TruckIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      className={className}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 7h11v9H3V7Zm11 3h4l3 3v3h-7v-6ZM7 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm10 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"
      />
    </svg>
  );
}
