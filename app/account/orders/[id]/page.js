import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowUpRight, PackageCheck } from "lucide-react";
import { getCurrentUser } from "../../../lib/auth";
import { getOrderStatusLabel } from "../../../lib/order-update.mjs";
import { formatPrice } from "../../../lib/utils";
import { findUserOrderById } from "../../../models/Order";

export default async function AccountOrderPage({ params }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=%2Faccount");

  const { id } = await params;
  const order = await findUserOrderById(id, user._id);
  if (!order) notFound();

  return (
    <main className="min-h-screen bg-[#F5F0E8] px-4 py-8 text-[#49372D] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/account"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#B98E86]"
        >
          <ArrowLeft size={15} />
          Back to my account
        </Link>

        <header className="mt-6 border-b border-[#B98E86]/25 pb-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B98E86]">
            Order details
          </p>
          <h1 className="mt-2 font-serif text-3xl">{order.trackingId}</h1>
          <p className="mt-2 text-xs text-[#49372D]/60">
            Placed{" "}
            {new Intl.DateTimeFormat(undefined, {
              dateStyle: "long",
              timeStyle: "short",
            }).format(order.createdAt)}
          </p>
        </header>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_300px]">
          <section className="border border-[#B98E86]/25 bg-[#FCFAF6] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-serif text-xl">Items</h2>
              <span className="rounded-full bg-[#E8D5D0] px-3 py-1 text-[10px] font-semibold capitalize">
                {getOrderStatusLabel(order.status)}
              </span>
            </div>
            <div className="mt-4 divide-y divide-[#B98E86]/20">
              {order.items.map((item, index) => (
                <article
                  key={`${item.productId}-${index}`}
                  className="flex gap-4 py-4"
                >
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-20 w-16 shrink-0 border border-[#B98E86]/20 object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-medium">{item.name}</h3>
                    <p className="mt-1 text-xs text-[#49372D]/60">
                      {item.size ? `Size ${item.size} · ` : ""}
                      {item.color ? `${item.color} · ` : ""}
                      Quantity {item.quantity}
                    </p>
                    <p className="mt-2 text-xs">
                      {formatPrice(item.unitPrice)} each
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold">
                    {formatPrice(item.lineTotal)}
                  </p>
                </article>
              ))}
            </div>
            <div className="mt-3 space-y-2 border-t border-[#B98E86]/20 pt-4 text-xs">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatPrice(order.pricing.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{formatPrice(order.pricing.shipping)}</span>
              </div>
              <div className="flex justify-between border-t border-[#B98E86]/20 pt-3 text-sm font-semibold">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </section>

          <aside className="space-y-5">
            <section className="border border-[#B98E86]/25 bg-[#FCFAF6] p-5">
              <h2 className="font-serif text-lg">Payment</h2>
              <p className="mt-2 text-xs capitalize">
                {order.payment.method.replaceAll("_", " ")}
              </p>
              <p className="mt-1 text-xs text-[#49372D]/60">
                {order.payment.status.replaceAll("_", " ")}
              </p>
            </section>

            <section className="border border-[#B98E86]/25 bg-[#FCFAF6] p-5">
              <h2 className="flex items-center gap-2 font-serif text-lg">
                <PackageCheck size={17} />
                Order progress
              </h2>
              <ol className="mt-4 space-y-4">
                {order.statusHistory.map((entry, index) => (
                  <li
                    key={`${entry.status}-${index}`}
                    className="border-l-2 border-[#B98E86] pl-3"
                  >
                    <p className="text-xs font-semibold capitalize">
                      {getOrderStatusLabel(entry.status)}
                    </p>
                    <p className="mt-1 text-[10px] text-[#49372D]/55">
                      {new Intl.DateTimeFormat(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(entry.timestamp)}
                    </p>
                  </li>
                ))}
              </ol>
              <Link
                href={`/track-order?trackingId=${encodeURIComponent(order.trackingId)}`}
                className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#B98E86] underline"
              >
                Public tracking page <ArrowUpRight size={13} />
              </Link>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
