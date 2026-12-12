"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Container from "../common/Container";
import Reveal from "../common/Reveal";
import { Check, ArrowUpRight, Mail } from "lucide-react";

export default function Newsletter() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    e.currentTarget.reset();
  };

  return (
    <section
      aria-labelledby="newsletter-title"
      className="relative isolate overflow-hidden bg-[#F5F0E8] text-[#49372D]"
    >
      {/* Decorative elements */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full border border-[#B98E86]/35"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full border border-[#B98E86]/25"
      />

      <Container className="relative py-16 sm:py-20 lg:py-24">
        <Reveal>
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            {/* Editorial content */}
            <div className="max-w-xl">
              <div className="mb-6 flex items-center gap-3">
                <span className="h-px w-9 bg-[#B98E86]" />

                <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#49372D]/75">
                  A little something special
                </span>
              </div>

              <h2
                id="newsletter-title"
                className="font-serif text-4xl font-normal leading-[1.12] tracking-[-0.035em] text-[#49372D] sm:text-5xl lg:text-[3.8rem]"
              >
                Style notes,
                <br />
                <span className="italic text-[#8C6259]">
                  straight to your inbox.
                </span>
              </h2>

              <p className="mt-6 max-w-md text-sm leading-7 text-[#49372D]/80 sm:text-base">
                Discover new collections, exclusive previews and thoughtful
                updates from the world of K.Collection.
              </p>
            </div>

            {/* Newsletter form */}
            <div className="w-full">
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl border border-[#B98E86]/45 bg-[#E8D5D0]/50 p-4 shadow-[0_18px_45px_-24px_rgba(73,55,45,0.2)] sm:p-5"
              >
                <label
                  htmlFor="newsletter-email"
                  className="mb-3 block px-1 text-[11px] font-medium uppercase tracking-[0.2em] text-[#49372D]/85"
                >
                  Your email address
                </label>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
                  <div className="flex h-[56px] w-full min-w-0 flex-1 items-center gap-3 rounded-xl border border-[#B98E86]/60 bg-[#FCFAF6] px-4 transition-colors duration-200 focus-within:border-[#49372D] focus-within:ring-1 focus-within:ring-[#49372D]/20">
                    <Mail
                      size={18}
                      strokeWidth={1.7}
                      className="shrink-0 text-[#8C6259]"
                    />

                    <input
                      id="newsletter-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="Enter your email"
                      onChange={() => submitted && setSubmitted(false)}
                      className="h-full w-full min-w-0 bg-transparent text-sm text-[#49372D] outline-none placeholder:text-[#8C786D] sm:text-[0.95rem]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="group flex h-[56px] w-full shrink-0 items-center justify-center gap-2.5 rounded-xl border border-[#49372D] bg-[#49372D] px-6 text-xs font-semibold uppercase tracking-[0.14em] text-[#FCFAF6] transition-all duration-300 hover:border-[#30251D] hover:bg-[#30251D] active:scale-[0.98] sm:w-auto"
                  >
                    <span>Subscribe</span>
                    <ArrowUpRight
                      size={17}
                      strokeWidth={1.8}
                      className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </button>
                </div>
              </form>

              <div aria-live="polite" className="min-h-8">
                <AnimatePresence mode="wait">
                  {submitted ? (
                    <motion.p
                      key="success"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      className="mt-4 flex items-center gap-2 text-xs font-medium text-[#49372D]"
                    >
                      <Check size={15} className="shrink-0 text-[#8C6259]" />
                      Thank you — Welcome to the K.Collection community.
                    </motion.p>
                  ) : (
                    <motion.p
                      key="privacy"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="mt-4 px-1 text-[11px] text-[#49372D]/65"
                    >
                      Thoughtful updates only. No spam, ever.
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
