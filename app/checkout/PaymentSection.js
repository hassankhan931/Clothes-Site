"use client";

import { Banknote, Smartphone, CheckCircle2 } from "lucide-react";
import {
  AVAILABLE_PAYMENT_METHOD_IDS,
} from "../lib/payment-methods.mjs";

export const PAYMENT_METHODS = [
  {
    id: "cod",
    title: "Cash on Delivery",
    description: "Pay when your order arrives",
    Icon: Banknote,
  },
  {
    id: "easypaisa",
    title: "EasyPaisa",
    description: "Online payment is not available yet",
    Icon: Smartphone,
  },
  {
    id: "nayapay",
    title: "NayaPay",
    description: "Online payment is not available yet",
    Icon: Smartphone,
  },
  {
    id: "sadapay",
    title: "SadaPay",
    description: "Online payment is not available yet",
    Icon: Smartphone,
  },
];

export default function PaymentSection({ paymentMethod, setPaymentMethod }) {
  return (
    <section aria-labelledby="payment-method-heading">
      <div className="mb-5">
        <h2 id="payment-method-heading" className="font-serif text-2xl">
          Payment method
        </h2>
        <p className="mt-1 text-xs text-[#49372D]/60">
          Cash on Delivery is currently available.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment methods">
        {PAYMENT_METHODS.map(({ id, title, description, Icon }) => {
          const available = AVAILABLE_PAYMENT_METHOD_IDS.includes(id);
          const selected = paymentMethod === id;

          return (
            <label
              key={id}
              className={`flex min-w-0 items-start gap-3 border p-4 ${
                available
                  ? "cursor-pointer"
                  : "cursor-not-allowed opacity-60"
              } ${
                selected
                  ? "border-[#49372D] bg-[#E8D5D0]/55"
                  : "border-[#B98E86]/35 bg-[#F5F0E8]"
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={id}
                checked={selected}
                disabled={!available}
                onChange={() => available && setPaymentMethod(id)}
                className="mt-1 shrink-0 accent-[#49372D]"
              />
              <Icon size={19} className="mt-0.5 shrink-0 text-[#B98E86]" />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{title}</span>
                  {available ? (
                    selected && (
                      <CheckCircle2
                        size={16}
                        aria-label="Selected"
                        className="text-[#B98E86]"
                      />
                    )
                  ) : (
                    <span className="rounded-full bg-[#E8D5D0] px-2 py-1 text-[9px] font-semibold uppercase tracking-wide">
                      Coming Soon
                    </span>
                  )}
                </span>
                <span className="mt-1 block text-xs leading-5 text-[#49372D]/60">
                  {description}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      <div className="mt-4 border border-[#B98E86]/30 bg-[#F5F0E8] p-4">
        <p className="text-sm font-medium">Cash on Delivery selected</p>
        <p className="mt-1 text-xs leading-5 text-[#49372D]/60">
          Pay when your order is delivered. No payment screenshot is required.
        </p>
      </div>
    </section>
  );
}
