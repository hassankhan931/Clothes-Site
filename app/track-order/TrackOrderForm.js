"use client";

import { useState } from "react";
import { Search, Truck, PackageCheck, LoaderCircle } from "lucide-react";
import {
  getOrderStatusLabel,
  ORDER_STATUSES,
} from "../lib/order-update.mjs";
import { formatPrice } from "../lib/utils";

const ORDER_STEPS = ORDER_STATUSES.filter((status) => status !== "cancelled");

function labelForStatus(status) {
  return getOrderStatusLabel(status);
}

function dateLabel(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function TrackOrderForm({ initialTrackingId }) {
  const [trackingId, setTrackingId] = useState(initialTrackingId);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setOrder(null);
    setLoading(true);

    try {
      const response = await fetch(
        `/api/orders/track?trackingId=${encodeURIComponent(trackingId.trim())}`,
        { cache: "no-store" },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.order) {
        throw new Error(data.error || "Unable to find that order.");
      }
      setOrder(data.order);
    } catch (requestError) {
      setError(requestError.message || "Unable to track this order.");
    } finally {
      setLoading(false);
    }
  }

  const currentStep = ORDER_STEPS.indexOf(order?.status);
  const isCancelled = order?.status === "cancelled";

  return (
    <main className="min-h-[70vh] bg-[#F5F0E8] px-4 py-10 text-[#49372D] sm:px-6 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <header className="text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#E8D5D0]">
            <Truck size={20} />
          </div>
          <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B98E86]">
            K.Collection · Delivery updates
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl">Track your order</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#49372D]/65">
            Enter the tracking ID from your order confirmation. No account is
            required.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
        >
          <label className="flex min-h-12 flex-1 items-center gap-3 border border-[#49372D]/20 bg-[#FCFAF6] px-4">
            <span className="sr-only">Tracking ID</span>
            <PackageCheck size={17} className="shrink-0 text-[#B98E86]" />
            <input
              value={trackingId}
              onChange={(event) => setTrackingId(event.target.value)}
              placeholder="KC-..."
              maxLength={60}
              required
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-12 items-center justify-center gap-2 bg-[#49372D] px-6 text-xs font-semibold uppercase tracking-wide text-[#FCFAF6] transition hover:bg-[#705448] disabled:opacity-60"
          >
            {loading ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Search size={16} />
            )}
            {loading ? "Searching" : "Track order"}
          </button>
        </form>

        {error && (
          <p role="alert" className="mx-auto mt-4 max-w-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
            {error}
          </p>
        )}

        {order && (
          <section className="mt-8 border border-[#B98E86]/25 bg-[#FCFAF6] p-5 sm:p-7">
            <div className="flex flex-col justify-between gap-3 border-b border-[#B98E86]/20 pb-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#B98E86]">
                  Tracking ID
                </p>
                <p className="mt-1 font-mono text-sm font-semibold">{order.trackingId}</p>
                <p className="mt-1 text-xs text-[#49372D]/55">
                  Order date: {dateLabel(order.createdAt)}
                </p>
              </div>
              <span className="inline-flex w-fit rounded-full bg-[#E8D5D0] px-4 py-2 text-xs font-semibold capitalize">
                {labelForStatus(order.status)}
              </span>
            </div>

            {isCancelled ? (
              <p className="mt-5 border border-[#B98E86]/25 bg-[#F5F0E8] p-4 text-sm">
                This order has been cancelled. Please contact customer support
                if you need more information.
              </p>
            ) : (
              <ol className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {ORDER_STEPS.map((step, index) => {
                  const completed = currentStep >= index;
                  return (
                    <li
                      key={step}
                      className={`flex items-center gap-2 rounded-lg border p-3 text-xs capitalize ${
                        completed
                          ? "border-[#B98E86]/50 bg-[#E8D5D0]/50"
                          : "border-[#49372D]/10 text-[#49372D]/45"
                      }`}
                    >
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#FCFAF6]">
                        {completed ? <PackageCheck size={13} /> : index + 1}
                      </span>
                      {labelForStatus(step)}
                    </li>
                  );
                })}
              </ol>
            )}

            {order.trackingInfo &&
              (order.trackingInfo.carrier ||
                order.trackingInfo.trackingNumber ||
                order.trackingInfo.estimatedDelivery) && (
                <div className="mt-5 border border-[#B98E86]/20 bg-[#F5F0E8] p-4 text-xs">
                  {order.trackingInfo.carrier && (
                    <p>Carrier: {order.trackingInfo.carrier}</p>
                  )}
                  {order.trackingInfo.trackingNumber && (
                    <p className="mt-1">
                      Carrier tracking number: {order.trackingInfo.trackingNumber}
                    </p>
                  )}
                  {order.trackingInfo.estimatedDelivery && (
                    <p className="mt-1">
                      Estimated delivery: {dateLabel(order.trackingInfo.estimatedDelivery)}
                    </p>
                  )}
                  {order.trackingInfo.trackingUrl && (
                    <a
                      href={order.trackingInfo.trackingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex font-semibold text-[#B98E86] underline"
                    >
                      Carrier updates
                    </a>
                  )}
                </div>
              )}

            <div className="mt-6 border-t border-[#B98E86]/20 pt-5">
              <h2 className="font-serif text-xl">Items in this order</h2>
              <div className="mt-3 divide-y divide-[#B98E86]/15">
                {order.items.map((item, index) => (
                  <article
                    key={`${item.name}-${index}`}
                    className="flex items-center gap-3 py-3"
                  >
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-14 w-11 shrink-0 border border-[#B98E86]/20 object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="mt-1 text-xs text-[#49372D]/60">
                        {item.size ? `Size ${item.size} · ` : ""}
                        {item.color ? `${item.color} · ` : ""}
                        Qty {item.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 text-xs font-semibold">
                      {formatPrice(item.lineTotal)}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            <ol className="mt-5 border-t border-[#B98E86]/20 pt-4">
              {order.statusHistory.map((entry, index) => (
                <li key={`${entry.status}-${index}`} className="py-2 text-xs">
                  <span className="font-semibold capitalize">
                    {labelForStatus(entry.status)}
                  </span>
                  <span className="ml-2 text-[#49372D]/55">
                    {dateLabel(entry.timestamp)}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </main>
  );
}
