// import Link from "next/link";
// import { ArrowUpRight, Heart, Sparkles, Gem } from "lucide-react";

// const VALUES = [
//   {
//     icon: Gem,
//     title: "Thoughtful Quality",
//     description:
//       "We focus on carefully selected pieces, considered details and styles made to be enjoyed beyond a single season.",
//   },
//   {
//     icon: Heart,
//     title: "Made with Care",
//     description:
//       "Every collection is approached with attention to comfort, elegance and the little details that make an outfit special.",
//   },
//   {
//     icon: Sparkles,
//     title: "Everyday Elegance",
//     description:
//       "Our vision is to make getting dressed feel effortless, confident and beautifully personal.",
//   },
// ];

// export default function AboutPage() {
//   return (
//     <main className="bg-[#F5F0E8] text-[#49372D]">
//       {/* Hero */}
//       <section className="relative overflow-hidden bg-[#E8D5D0]/45">
//         <div className="mx-auto grid min-h-[470px] max-w-7xl items-center gap-10 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:px-12 lg:py-28">
//           <div>
//             <p className="mb-6 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#B98E86]">
//               The story behind the style
//             </p>

//             <h1 className="max-w-xl font-serif text-5xl leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">
//               More than fashion.
//               <span className="mt-2 block italic text-[#B98E86]">
//                 A feeling.
//               </span>
//             </h1>

//             <p className="mt-7 max-w-lg text-sm leading-8 text-[#49372D]/75 sm:text-base">
//               Welcome to K.Collection — a fashion destination inspired by
//               timeless femininity, thoughtful details and the beauty of everyday
//               dressing.
//             </p>

//             <Link
//               href="/shop"
//               className="mt-9 inline-flex items-center gap-3 border-b border-[#49372D] pb-2 text-xs font-semibold uppercase tracking-[0.16em] transition-colors hover:border-[#B98E86] hover:text-[#B98E86]"
//             >
//               Explore the collection
//               <ArrowUpRight size={16} />
//             </Link>
//           </div>

//           <div className="relative mx-auto w-full max-w-[480px]">
//             <div className="aspect-[4/5] overflow-hidden rounded-t-[48%] rounded-b-[8px] bg-[#E8D5D0]">
//               <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#F5F0E8] via-[#E8D5D0] to-[#B98E86]/40">
//                 <span className="font-serif text-5xl italic text-[#49372D]/70">
//                   K.
//                 </span>
//               </div>
//             </div>
//             <p className="mt-4 text-center text-[10px] uppercase tracking-[0.25em] text-[#B98E86]">
//               K.Collection · A style of your own
//             </p>
//           </div>
//         </div>
//       </section>

//       {/* Brand story */}
//       <section className="mx-auto max-w-4xl px-5 py-20 text-center sm:px-8 sm:py-28">
//         <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#B98E86]">
//           Our story
//         </p>

//         <h2 className="mt-5 font-serif text-3xl leading-tight sm:text-5xl">
//           Style should feel as beautiful as it looks.
//         </h2>

//         <p className="mx-auto mt-7 max-w-2xl text-sm leading-8 text-[#49372D]/70 sm:text-base">
//           K.Collection is built around a simple idea: fashion should help you
//           express who you are. From everyday essentials to occasion-worthy
//           looks, our aim is to bring together pieces that feel elegant,
//           comfortable and easy to make your own.
//         </p>
//       </section>

//       {/* Values */}
//       <section className="bg-[#E8D5D0]/40 px-5 py-20 sm:px-8 sm:py-24">
//         <div className="mx-auto max-w-7xl">
//           <div className="mx-auto mb-12 max-w-xl text-center">
//             <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#B98E86]">
//               What matters to us
//             </p>
//             <h2 className="mt-4 font-serif text-3xl sm:text-4xl">
//               The K.Collection philosophy
//             </h2>
//           </div>

//           <div className="grid gap-5 md:grid-cols-3">
//             {VALUES.map(({ icon: Icon, title, description }, index) => (
//               <article
//                 key={title}
//                 className="border border-[#B98E86]/20 bg-[#F5F0E8] p-8 sm:p-9"
//               >
//                 <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8D5D0]">
//                   <Icon size={21} strokeWidth={1.6} />
//                 </span>

//                 <p className="mt-8 text-[10px] uppercase tracking-[0.2em] text-[#B98E86]">
//                   0{index + 1}
//                 </p>

//                 <h3 className="mt-3 font-serif text-2xl">{title}</h3>

//                 <p className="mt-4 text-sm leading-7 text-[#49372D]/70">
//                   {description}
//                 </p>
//               </article>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* Closing CTA */}
//       <section className="px-5 py-20 text-center sm:py-24">
//         <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#B98E86]">
//           Your style, your story
//         </p>

//         <h2 className="mt-5 font-serif text-4xl sm:text-5xl">
//           Find something you love.
//         </h2>

//         <Link
//           href="/shop"
//           className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#49372D] px-7 py-4 text-xs font-semibold uppercase tracking-[0.15em] text-[#F5F0E8] transition hover:bg-[#B98E86]"
//         >
//           Shop K.Collection
//           <ArrowUpRight size={16} />
//         </Link>
//       </section>
//     </main>
//   );
// }

"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, Heart, Sparkles, Gem } from "lucide-react";

const VALUES = [
  {
    icon: Gem,
    title: "Thoughtful Quality",
    description:
      "We focus on carefully selected pieces, considered details and styles made to be enjoyed beyond a single season.",
  },
  {
    icon: Heart,
    title: "Made with Care",
    description:
      "Every collection is approached with attention to comfort, elegance and the little details that make an outfit special.",
  },
  {
    icon: Sparkles,
    title: "Everyday Elegance",
    description:
      "Our vision is to make getting dressed feel effortless, confident and beautifully personal.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
  },
};

const stagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.16 },
  },
};

export default function AboutPage() {
  return (
    <main className="overflow-hidden bg-[#F5F0E8] text-[#49372D]">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#E8D5D0]/35">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#B98E86]/10 blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:min-h-[680px] lg:grid-cols-[1fr_0.9fr] lg:gap-20 lg:px-12 lg:py-24">
          {/* Hero content */}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="visible"
            className="relative z-10"
          >
            <motion.p
              variants={fadeUp}
              className="mb-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#B98E86]"
            >
              <span className="h-px w-9 bg-[#B98E86]" />
              The story behind the style
            </motion.p>

            <motion.h1
              variants={fadeUp}
              className="max-w-xl font-serif text-5xl leading-[1.08] tracking-tight sm:text-6xl lg:text-[76px]"
            >
              More than fashion.
              <span className="mt-2 block italic text-[#B98E86]">
                A feeling.
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-7 max-w-lg text-sm leading-8 text-[#49372D]/75 sm:text-base"
            >
              Welcome to K.Collection — a fashion destination inspired by
              timeless femininity, thoughtful details and the beauty of everyday
              dressing.
            </motion.p>

            <motion.div variants={fadeUp}>
              <Link
                href="/shop"
                className="group mt-9 inline-flex items-center gap-3 border-b border-[#49372D] pb-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors duration-300 hover:border-[#B98E86] hover:text-[#B98E86]"
              >
                Explore the collection
                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </Link>
            </motion.div>
          </motion.div>

          {/* Fashion image */}
          <motion.div
            initial={{ opacity: 0, x: 45, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{
              duration: 1,
              delay: 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative mx-auto w-full max-w-[500px]"
          >
            <div className="absolute -inset-3 rounded-[220px_220px_12px_12px] border border-[#B98E86]/40" />

            <div className="relative aspect-[4/5] overflow-hidden rounded-[220px_220px_8px_8px] bg-[#E8D5D0]">
              <Image
                src="https://images.pexels.com/photos/30415590/pexels-photo-30415590.jpeg?auto=compress&cs=tinysrgb&w=1200"
                alt="Elegant beige fashion editorial for K.Collection"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 45vw"
                className="object-cover object-center transition-transform duration-[1200ms] hover:scale-[1.04]"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#49372D]/25 via-transparent to-transparent" />
            </div>

            {/* Floating label */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.7 }}
              className="absolute -bottom-5 -left-3 rounded-sm border border-[#B98E86]/30 bg-[#FCFAF6] px-5 py-4 shadow-xl shadow-[#49372D]/10 sm:-left-10 sm:px-7"
            >
              <p className="font-serif text-2xl italic">K.</p>
              <p className="mt-1 text-[9px] uppercase tracking-[0.2em] text-[#B98E86]">
                A style of your own
              </p>
            </motion.div>

            <span className="absolute -right-3 top-10 hidden h-16 w-16 rounded-full border border-[#B98E86]/40 sm:block" />
          </motion.div>
        </div>
      </section>

      {/* BRAND STORY */}
      <section className="relative px-5 py-24 text-center sm:px-8 sm:py-32">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="mx-auto max-w-4xl"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#B98E86]">
            Our story
          </p>

          <h2 className="mt-6 font-serif text-3xl leading-tight sm:text-5xl lg:text-6xl">
            Style should feel as
            <span className="block italic text-[#B98E86]">
              beautiful as it looks.
            </span>
          </h2>

          <p className="mx-auto mt-8 max-w-2xl text-sm leading-8 text-[#49372D]/70 sm:text-base">
            K.Collection is built around a simple idea: fashion should help you
            express who you are. From everyday essentials to occasion-worthy
            looks, our aim is to bring together pieces that feel elegant,
            comfortable and easy to make your own.
          </p>

          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="mx-auto mt-10 h-px w-20 origin-center bg-[#B98E86]"
          />
        </motion.div>
      </section>

      {/* VALUES */}
      <section className="bg-[#E8D5D0]/40 px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mx-auto mb-14 max-w-xl text-center"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#B98E86]">
              What matters to us
            </p>
            <h2 className="mt-5 font-serif text-3xl sm:text-5xl">
              The K.Collection philosophy
            </h2>
            <p className="mt-5 text-sm leading-7 text-[#49372D]/65">
              The little details that make personal style feel special.
            </p>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="grid gap-5 md:grid-cols-3"
          >
            {VALUES.map(({ icon: Icon, title, description }, index) => (
              <motion.article
                key={title}
                variants={fadeUp}
                whileHover={{ y: -8 }}
                transition={{ duration: 0.3 }}
                className="group border border-[#B98E86]/20 bg-[#FCFAF6] p-8 transition-shadow duration-500 hover:shadow-xl hover:shadow-[#49372D]/[0.06] sm:p-10"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E8D5D0] transition-all duration-500 group-hover:bg-[#49372D] group-hover:text-[#F5F0E8]">
                  <Icon size={23} strokeWidth={1.5} />
                </span>

                <p className="mt-9 text-[10px] uppercase tracking-[0.2em] text-[#B98E86]">
                  0{index + 1}
                </p>

                <h3 className="mt-3 font-serif text-2xl">{title}</h3>

                <p className="mt-4 text-sm leading-7 text-[#49372D]/70">
                  {description}
                </p>

                <div className="mt-8 h-px w-10 bg-[#B98E86] transition-all duration-500 group-hover:w-full" />
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="relative overflow-hidden px-5 py-24 text-center sm:py-32">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E8D5D0]/50 blur-3xl" />

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="relative z-10"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#B98E86]">
            Your style, your story
          </p>

          <h2 className="mt-6 font-serif text-4xl sm:text-6xl">
            Find something
            <span className="block italic text-[#B98E86]">you love.</span>
          </h2>

          <Link
            href="/shop"
            className="group mt-10 inline-flex items-center gap-3 rounded-full bg-[#49372D] px-8 py-4 text-xs font-semibold uppercase tracking-[0.15em] text-[#F5F0E8] transition-all duration-300 hover:bg-[#B98E86] hover:shadow-xl hover:shadow-[#49372D]/15"
          >
            Shop K.Collection
            <ArrowUpRight
              size={17}
              className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </Link>
        </motion.div>
      </section>
    </main>
  );
}
