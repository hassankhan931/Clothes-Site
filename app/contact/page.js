"use client";

import { useRef, useState } from "react";
import {
  ArrowUpRight,
  Mail,
  MessageCircle,
  Clock3,
  CheckCircle2,
} from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionId = useRef("");
  const submitting = useRef(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting.current) return;

    const form = e.currentTarget;
    const formData = new FormData(form);
    submitting.current = true;
    setIsSubmitting(true);
    setSubmitted(false);
    setSubmitError("");

    if (!submissionId.current) {
      submissionId.current = window.crypto.randomUUID();
    }

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          subject: formData.get("subject"),
          message: formData.get("message"),
          submissionId: submissionId.current,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.error || "Unable to send your message.");
      }

      setSubmitted(true);
      form.reset();
      submissionId.current = "";
    } catch (error) {
      setSubmitError(error.message || "Unable to send your message right now.");
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <main className="bg-[#F5F0E8] text-[#49372D]">
      {/* Hero */}
      <section className="bg-[#E8D5D0]/45 px-5 py-20 text-center sm:px-8 sm:py-28">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#B98E86]">
          We&apos;d love to hear from you
        </p>

        <h1 className="mt-5 font-serif text-5xl sm:text-6xl">Get in touch.</h1>

        <p className="mx-auto mt-6 max-w-lg text-sm leading-8 text-[#49372D]/70 sm:text-base">
          Have a question about an order, a product or our collections? We&apos;re
          here to help.
        </p>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-12">
        {/* Contact information */}
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#B98E86]">
            Contact information
          </p>

          <h2 className="mt-4 max-w-sm font-serif text-3xl leading-tight sm:text-4xl">
            Let&apos;s make your experience special.
          </h2>

          <p className="mt-5 max-w-sm text-sm leading-7 text-[#49372D]/65">
            Reach out to us for help with shopping, sizing, orders or anything
            else related to K.Collection.
          </p>

          <div className="mt-10 space-y-7">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E8D5D0]">
                <Mail size={19} />
              </span>
              <div>
                <h3 className="text-sm font-semibold">Email support</h3>
                <p className="mt-1 text-xs leading-6 text-[#49372D]/60">
                  Add your official store email here.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E8D5D0]">
                <MessageCircle size={19} />
              </span>
              <div>
                <h3 className="text-sm font-semibold">Customer assistance</h3>
                <p className="mt-1 text-xs leading-6 text-[#49372D]/60">
                  For order, product and shopping enquiries.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E8D5D0]">
                <Clock3 size={19} />
              </span>
              <div>
                <h3 className="text-sm font-semibold">Support hours</h3>
                <p className="mt-1 text-xs leading-6 text-[#49372D]/60">
                  Add your customer support timings here.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact form */}
        <div className="border border-[#B98E86]/25 bg-[#FCFAF6] p-6 sm:p-10">
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#B98E86]">
            Send us a message
          </p>

          <h2 className="mt-3 font-serif text-3xl">How can we help?</h2>

          <form
            onSubmit={handleSubmit}
            onChange={() => {
              setSubmitted(false);
              setSubmitError("");
            }}
            className="mt-8 space-y-5"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-2 block text-xs font-medium"
                >
                  Your name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Enter your name"
                  className="h-12 w-full border border-[#B98E86]/30 bg-[#F5F0E8] px-4 text-sm outline-none transition focus:border-[#49372D]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-2 block text-xs font-medium"
                >
                  Email address
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Enter your email"
                  className="h-12 w-full border border-[#B98E86]/30 bg-[#F5F0E8] px-4 text-sm outline-none transition focus:border-[#49372D]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="mb-2 block text-xs font-medium"
              >
                Subject
              </label>
              <select
                id="contact-subject"
                name="subject"
                defaultValue=""
                required
                className="h-12 w-full border border-[#B98E86]/30 bg-[#F5F0E8] px-4 text-sm outline-none focus:border-[#49372D]"
              >
                <option value="" disabled>
                  Select a subject
                </option>
                <option value="Order enquiry">Order enquiry</option>
                <option value="Product information">Product information</option>
                <option value="Sizing and fit">Sizing and fit</option>
                <option value="Returns and exchange">
                  Returns and exchange
                </option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-2 block text-xs font-medium"
              >
                Your message
              </label>
              <textarea
                id="contact-message"
                name="message"
                required
                rows={5}
                placeholder="Tell us how we can help..."
                className="w-full resize-y border border-[#B98E86]/30 bg-[#F5F0E8] px-4 py-3 text-sm outline-none transition focus:border-[#49372D]"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex min-h-12 w-full items-center justify-center gap-3 bg-[#49372D] px-6 text-xs font-semibold uppercase tracking-[0.15em] text-[#F5F0E8] transition hover:bg-[#B98E86] disabled:cursor-wait disabled:opacity-60"
            >
              {isSubmitting ? "Sending…" : "Send message"}
              <ArrowUpRight size={17} />
            </button>

            {submitError && (
              <p role="alert" className="text-xs leading-6 text-red-800">
                {submitError}
              </p>
            )}

            {submitted && (
              <p
                role="status"
                className="flex items-center gap-2 text-xs leading-6 text-[#49372D]"
              >
                <CheckCircle2 size={17} />
                Your message has been received. Our team will be in touch.
              </p>
            )}
          </form>
        </div>
      </section>
    </main>
  );
}
