// "use client";

// import { motion } from "framer-motion";
// import Image from "../../lib/next-image";
// import Container from "../common/Container";
// import Button from "../common/Button";

// const HERO = {
//   desktopImage:
//     "https://www.shreekama.com/cdn/shop/articles/d760063f0a386361080897b921581a3c.png?v=1764849310&width=1780",

//   mobileImage: "/images/hero/hero-mobile.jpg",

//   imageAlt:
//     "Woman in an ivory embroidered kameez standing in a sunlit palace corridor",

//   eyebrow: "New Season",
//   titleLines: ["A quieter", "kind of elegance"],
//   subtitle: "Timeless designs. Effortless style.",

//   cta: {
//     label: "Discover the collection",
//     href: "/collections",
//   },
// };

// const EASE = [0.22, 1, 0.36, 1];

// export default function Hero() {
//   return (
//     <section
//       aria-label="Featured collection"
//       className="relative overflow-hidden bg-[#F5F0E8]"
//     >
//       <div className="relative min-h-[680px] h-[88svh] max-h-[950px] md:h-[clamp(580px,78vh,950px)] md:min-h-[580px]">
//         {/* Background Image */}
//         {/* Desktop, Laptop and Tablet Image */}
//         <Image
//           src={HERO.desktopImage}
//           alt={HERO.imageAlt}
//           fill
//           priority
//           sizes="100vw"
//           className="hidden object-cover object-[85%_18%] md:block"
//         />

//         {/* Mobile Image */}
//         <Image
//           src={HERO.mobileImage}
//           alt={HERO.imageAlt}
//           fill
//           priority
//           sizes="100vw"
//           className="object-cover object-center md:hidden"
//         />

//         {/* Readability overlays */}
//         <div
//           aria-hidden="true"
//           className="absolute inset-0 bg-gradient-to-t from-[#F5F0E8]/95 via-[#F5F0E8]/35 to-transparent md:bg-gradient-to-r md:from-[#F5F0E8]/75 md:via-[#F5F0E8]/30 md:to-transparent"
//         />

//         {/* Hero Content */}
//         <Container className="relative z-10 h-full">
//           <div className="flex h-full items-end pb-14 sm:pb-16 md:items-center md:pb-0">
//             <div className="max-w-[560px] pb-2 md:max-w-[46%] lg:max-w-[48%]">
//               <motion.p
//                 initial={{ opacity: 0, y: 18 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 transition={{ duration: 0.8, delay: 0.25, ease: EASE }}
//                 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.32em] text-[#49372D]/80 sm:text-xs md:mb-6"
//               >
//                 {HERO.eyebrow}
//               </motion.p>

//               <h1 className="font-serif text-[2.8rem] font-normal leading-[1.02] tracking-tight text-[#49372D] min-[400px]:text-[3.3rem] sm:text-6xl md:text-[3.5rem] lg:text-[4.5rem] xl:text-[5.2rem]">
//                 {HERO.titleLines.map((line, i) => (
//                   <span
//                     key={line}
//                     className="block overflow-hidden pb-[0.08em]"
//                   >
//                     <motion.span
//                       className="block"
//                       initial={{ y: "110%" }}
//                       animate={{ y: 0 }}
//                       transition={{
//                         duration: 1,
//                         delay: 0.35 + i * 0.14,
//                         ease: EASE,
//                       }}
//                     >
//                       {line}
//                     </motion.span>
//                   </span>
//                 ))}
//               </h1>

//               <motion.p
//                 initial={{ opacity: 0, y: 14 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 transition={{ duration: 0.8, delay: 0.85, ease: EASE }}
//                 className="mt-4 max-w-sm text-sm leading-6 text-[#49372D]/85 sm:text-base md:mt-6"
//               >
//                 {HERO.subtitle}
//               </motion.p>

//               <motion.div
//                 initial={{ opacity: 0, y: 14 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 transition={{ duration: 0.8, delay: 1, ease: EASE }}
//                 className="mt-6 md:mt-9"
//               >
//                 <Button href={HERO.cta.href}>{HERO.cta.label}</Button>
//               </motion.div>
//             </div>
//           </div>
//         </Container>
//       </div>
//     </section>
//   );
// }

"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "../../lib/next-image";
import Container from "../common/Container";
import Button from "../common/Button";

const HERO_IMAGES = [
  {
    desktop:
      "https://images.pexels.com/photos/28949654/pexels-photo-28949654.jpeg",

    mobile:
      "https://images.pexels.com/photos/41370575/pexels-photo-41370575.jpeg",
  },
  {
    desktop:
      "https://images.pexels.com/photos/35485404/pexels-photo-35485404.jpeg",
    mobile:
      "https://images.pexels.com/photos/34933699/pexels-photo-34933699.jpeg",
  },
  {
    desktop:
      "https://images.pexels.com/photos/20420573/pexels-photo-20420573.jpeg",
    mobile:
      "https://images.pexels.com/photos/29413566/pexels-photo-29413566.jpeg",
  },
  {
    desktop:
      "https://images.pexels.com/photos/36104908/pexels-photo-36104908.jpeg?cs=srgb&dl=pexels-dhanno-36104908.jpg&fm=jpg",
    mobile:
      "https://images.pexels.com/photos/41370652/pexels-photo-41370652.jpeg",
  },
];

const HERO = {
  imageAlt: "Elegant women's fashion collection in a luxurious setting",
  eyebrow: "New Season",
  titleLines: ["A quieter", "kind of elegance"],
  subtitle: "Timeless designs. Effortless style.",
  cta: {
    label: "Discover the collection",
    href: "/collections",
  },
};

const EASE = [0.22, 1, 0.36, 1];

export default function Hero() {
  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((previous) => (previous + 1) % HERO_IMAGES.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section
      aria-label="Featured collection"
      className="relative overflow-hidden bg-[#F5F0E8]"
    >
      <div className="relative min-h-[680px] h-[88svh] max-h-[950px] md:h-[clamp(580px,78vh,950px)] md:min-h-[580px]">
        {/* Automatic Background Image Slider */}
        <AnimatePresence mode="sync">
          <motion.div
            key={currentImage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            {/* Desktop, Laptop and Tablet */}
            <Image
              src={HERO_IMAGES[currentImage].desktop}
              alt={HERO.imageAlt}
              fill
              priority={currentImage === 0}
              sizes="100vw"
              className="hidden object-cover object-[85%_18%] md:block"
            />

            {/* Mobile */}
            <Image
              src={HERO_IMAGES[currentImage].mobile}
              alt={HERO.imageAlt}
              fill
              priority={currentImage === 0}
              sizes="100vw"
              className="object-cover object-center md:hidden"
            />
          </motion.div>
        </AnimatePresence>

        {/* Readability Overlays */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#F5F0E8]/95 via-[#F5F0E8]/35 to-transparent md:bg-gradient-to-r md:from-[#F5F0E8]/75 md:via-[#F5F0E8]/30 md:to-transparent"
        />

        {/* Hero Content */}
        <Container className="relative z-10 h-full">
          <div className="flex h-full items-end pb-14 sm:pb-16 md:items-center md:pb-0">
            <div className="max-w-[560px] pb-2 md:max-w-[46%] lg:max-w-[48%]">
              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.25, ease: EASE }}
                className="mb-4 text-[10px] font-semibold uppercase tracking-[0.32em] text-[#49372D]/80 sm:text-xs md:mb-6"
              >
                {HERO.eyebrow}
              </motion.p>

              <h1 className="font-serif text-[2.8rem] font-normal leading-[1.02] tracking-tight text-[#49372D] min-[400px]:text-[3.3rem] sm:text-6xl md:text-[3.5rem] lg:text-[4.5rem] xl:text-[5.2rem]">
                {HERO.titleLines.map((line, i) => (
                  <span
                    key={line}
                    className="block overflow-hidden pb-[0.08em]"
                  >
                    <motion.span
                      className="block"
                      initial={{ y: "110%" }}
                      animate={{ y: 0 }}
                      transition={{
                        duration: 1,
                        delay: 0.35 + i * 0.14,
                        ease: EASE,
                      }}
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.85, ease: EASE }}
                className="mt-4 max-w-sm text-sm leading-6 text-[#49372D]/85 sm:text-base md:mt-6"
              >
                {HERO.subtitle}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1, ease: EASE }}
                className="mt-6 md:mt-9"
              >
                <Button href={HERO.cta.href}>{HERO.cta.label}</Button>
              </motion.div>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
