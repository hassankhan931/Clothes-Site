"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Minus, MessageCircle } from "lucide-react";
import Link from "next/link";

const FAQS = [
  {
    category: "Orders",
    questions: [
      {
        question: "How can I place an order?",
        answer:
          "Browse our collections, select your preferred product, choose your size and color, and add it to your bag. Follow the checkout process to complete your order.",
      },
      {
        question: "Can I modify or cancel my order?",
        answer:
          "Please contact our customer support as soon as possible if you need to modify or cancel an order. Changes may not be possible once an order has been processed or dispatched.",
      },
      {
        question: "How do I know if my order is confirmed?",
        answer:
          "Your order confirmation should be shared through the contact details provided during checkout. Order confirmation functionality will depend on the store's checkout integration.",
      },
    ],
  },
  {
    category: "Products & Sizing",
    questions: [
      {
        question: "How do I choose the right size?",
        answer:
          "Check the size guide available on the product page before ordering. Compare your measurements with the size information to find your preferred fit.",
      },
      {
        question: "Are product colors exactly as shown?",
        answer:
          "We aim to display product colors as accurately as possible. However, slight variations may occur due to screen settings, lighting and photography.",
      },
      {
        question: "Will sold-out products be restocked?",
        answer:
          "Restocks depend on product availability. Please check the product page or contact our team for updates about a particular item.",
      },
    ],
  },
  {
    category: "Shipping & Delivery",
    questions: [
      {
        question: "Where do you deliver?",
        answer:
          "Delivery coverage and available locations will be displayed during checkout once shipping services are configured for the store.",
      },
      {
        question: "How long does delivery take?",
        answer:
          "Delivery timelines depend on your location, order processing and courier availability. Your actual estimated delivery time should be confirmed when your order is placed.",
      },
      {
        question: "How can I track my order?",
        answer:
          "Once order tracking is enabled, tracking details can be shared after dispatch. You can also contact customer support for order updates.",
      },
    ],
  },
  {
    category: "Returns & Exchanges",
    questions: [
      {
        question: "Can I return or exchange an item?",
        answer:
          "Return and exchange eligibility depends on the store's official policy. Please contact customer support before sending an item back.",
      },
      {
        question: "What if I receive a damaged or incorrect item?",
        answer:
          "Contact customer support with your order details and clear photographs of the issue so the team can review your request.",
      },
      {
        question: "How long do refunds take?",
        answer:
          "Refund timelines depend on the approved return and the payment method used. The applicable timeline should be communicated when your refund is processed.",
      },
    ],
  },
];

export default function FAQPage() {
  const [activeCategory, setActiveCategory] = useState("Orders");
  const [openQuestion, setOpenQuestion] = useState("0-0");

  const selectedFAQs =
    FAQS.find((item) => item.category === activeCategory)?.questions ?? [];

  return (
    <main className="min-h-screen bg-[#F5F0E8] text-[#49372D]">
      {/* Hero */}
      <section className="bg-[#E8D5D0]/45 px-5 py-20 text-center sm:px-8 sm:py-24">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#B98E86]">
          Here to make things easier
        </p>

        <h1 className="mt-5 font-serif text-5xl sm:text-6xl">
          Frequently asked
          <span className="block italic text-[#B98E86]">questions.</span>
        </h1>

        <p className="mx-auto mt-6 max-w-lg text-sm leading-8 text-[#49372D]/70">
          Find answers to common questions about shopping, products, delivery
          and your K.Collection experience.
        </p>
      </section>

      {/* FAQ content */}
      <section className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="flex flex-wrap justify-center gap-2">
          {FAQS.map(({ category }) => (
            <button
              key={category}
              onClick={() => {
                setActiveCategory(category);
                setOpenQuestion(null);
              }}
              className={`rounded-full border px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                activeCategory === category
                  ? "border-[#49372D] bg-[#49372D] text-[#F5F0E8]"
                  : "border-[#B98E86]/40 bg-transparent text-[#49372D] hover:bg-[#E8D5D0]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="mt-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-3"
            >
              {selectedFAQs.map(({ question, answer }, index) => {
                const id = `${FAQS.findIndex(
                  (item) => item.category === activeCategory,
                )}-${index}`;

                const isOpen = openQuestion === id;

                return (
                  <article
                    key={question}
                    className="border border-[#B98E86]/25 bg-[#FCFAF6]"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenQuestion(isOpen ? null : id)}
                      className="flex w-full items-center justify-between gap-5 px-5 py-6 text-left sm:px-7"
                    >
                      <span className="font-serif text-lg sm:text-xl">
                        {question}
                      </span>

                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E8D5D0]">
                        {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{
                            duration: 0.25,
                            ease: "easeInOut",
                          }}
                          className="overflow-hidden"
                        >
                          <p className="max-w-3xl px-5 pb-6 text-sm leading-7 text-[#49372D]/70 sm:px-7">
                            {answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </article>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Contact CTA */}
        <div className="mt-16 bg-[#E8D5D0]/55 px-6 py-10 text-center sm:px-10">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F5F0E8]">
            <MessageCircle size={21} />
          </span>

          <h2 className="mt-5 font-serif text-3xl">Still have questions?</h2>

          <p className="mt-3 text-sm leading-7 text-[#49372D]/70">
            Our team would love to help you with your enquiry.
          </p>

          <Link
            href="/contact"
            className="mt-7 inline-flex items-center rounded-full bg-[#49372D] px-7 py-4 text-xs font-semibold uppercase tracking-[0.15em] text-[#F5F0E8] transition hover:bg-[#B98E86]"
          >
            Contact us
          </Link>
        </div>
      </section>
    </main>
  );
}
