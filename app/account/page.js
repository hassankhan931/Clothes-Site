import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  ShoppingBag,
  UserRound,
  Mail,
  Package,
  Heart,
  Headphones,
} from "lucide-react";

import { getCurrentUser } from "../lib/auth";
import { getOrderStatusLabel } from "../lib/order-update.mjs";
import { formatPrice } from "../lib/utils";
import { listOrdersForUser } from "../models/Order";
import LogoutButton from "./LogoutButton";

export default async function AccountPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?next=%2Faccount");
  }
  const orders = await listOrdersForUser(user._id, { limit: 10 });

  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <main className="min-h-screen bg-[#F5F0E8] text-[#49372D]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Page heading */}
        <div className="mb-8 flex flex-col gap-3 border-b border-[#B98E86]/25 pb-7 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B98E86]">
              K.Collection / My account
            </p>
            <h1 className="font-serif text-2xl font-medium sm:text-3xl">
              My Account
            </h1>
            <p className="mt-2 text-xs text-[#49372D]/60 sm:text-sm">
              Manage your profile and shopping activity.
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex w-fit items-center gap-2 text-xs font-medium transition hover:text-[#B98E86]"
          >
            Continue shopping
            <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">
          {/* Profile card */}
          <aside className="overflow-hidden border border-[#B98E86]/25 bg-[#FCFAF6]">
            <div className="bg-[#49372D] px-5 py-7 text-[#FCFAF6] sm:px-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 font-serif text-lg">
                  {initials}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{user.name}</p>
                  <p className="mt-1 truncate text-[11px] text-white/65">
                    {user.email}
                  </p>
                </div>
              </div>

              <p className="mt-5 text-[9px] uppercase tracking-[0.2em] text-white/55">
                Member account
              </p>
            </div>

            <div className="p-3 sm:p-4">
              <p className="px-3 pb-3 pt-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#B98E86]">
                Account menu
              </p>

              <div className="flex items-center gap-3 bg-[#E8D5D0]/60 px-3 py-3 text-xs font-medium">
                <UserRound size={16} />
                Account overview
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#B98E86]" />
              </div>

              <Link
                href="/account#orders"
                className="mt-1 flex items-center gap-3 px-3 py-3 text-xs transition hover:bg-[#E8D5D0]/40"
              >
                <ShoppingBag size={16} />
                My orders
                <ArrowUpRight size={14} className="ml-auto text-[#B98E86]" />
              </Link>

              <Link
                href="/wishlist"
                className="mt-1 flex items-center gap-3 px-3 py-3 text-xs transition hover:bg-[#E8D5D0]/40"
              >
                <Heart size={16} />
                My wishlist
                <ArrowUpRight size={14} className="ml-auto text-[#B98E86]" />
              </Link>

              <div className="my-4 border-t border-[#B98E86]/20" />

              <div className="px-3 pb-2">
                <LogoutButton />
              </div>
            </div>
          </aside>

          {/* Main dashboard */}
          <div className="min-w-0 space-y-6">
            {/* Welcome */}
            <section className="flex flex-col justify-between gap-4 border border-[#B98E86]/25 bg-[#FCFAF6] p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B98E86]">
                  Personal dashboard
                </p>
                <h2 className="mt-2 font-serif text-xl sm:text-2xl">
                  Welcome back, {user.name.split(" ")[0]}.
                </h2>
                <p className="mt-2 text-xs leading-6 text-[#49372D]/60">
                  Your account details and shopping activity, all in one place.
                </p>
              </div>

              <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E8D5D0]/60 sm:flex">
                <UserRound size={21} />
              </div>
            </section>

            {/* Personal details */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#B98E86]">
                    Your information
                  </p>
                  <h2 className="mt-1 font-serif text-lg sm:text-xl">
                    Personal details
                  </h2>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex min-w-0 items-center gap-4 border border-[#B98E86]/25 bg-[#FCFAF6] p-4 sm:p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8D5D0]/60">
                    <UserRound size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[9px] uppercase tracking-[0.15em] text-[#B98E86]">
                      Full name
                    </p>
                    <p className="mt-1 break-words text-sm font-medium">
                      {user.name}
                    </p>
                  </div>
                </div>

                <div className="flex min-w-0 items-center gap-4 border border-[#B98E86]/25 bg-[#FCFAF6] p-4 sm:p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8D5D0]/60">
                    <Mail size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[9px] uppercase tracking-[0.15em] text-[#B98E86]">
                      Email address
                    </p>
                    <p className="mt-1 break-all text-xs font-medium sm:text-sm">
                      {user.email}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Orders */}
            <section id="orders" className="border border-[#B98E86]/25 bg-[#FCFAF6]">
              <div className="flex items-center justify-between border-b border-[#B98E86]/20 px-5 py-4 sm:px-6">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#B98E86]">
                    Shopping activity
                  </p>
                  <h2 className="mt-1 font-serif text-lg sm:text-xl">
                    Recent orders
                  </h2>
                </div>

                <Package size={19} className="text-[#B98E86]" />
              </div>

              {orders.length ? (
                <div className="divide-y divide-[#B98E86]/20">
                  {orders.map((order) => (
                    <article
                      key={order._id.toString()}
                      className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold">{order.trackingId}</p>
                        <p className="mt-1 text-[11px] text-[#49372D]/55">
                          {new Intl.DateTimeFormat(undefined, {
                            dateStyle: "medium",
                          }).format(order.createdAt)}
                          {" · "}
                          {order.items.length}{" "}
                          {order.items.length === 1 ? "item" : "items"}
                        </p>
                        <p className="mt-1 text-xs capitalize">
                          Status: {getOrderStatusLabel(order.status)}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                        <p className="text-sm font-semibold">
                          {formatPrice(order.total)}
                        </p>
                        <Link
                          href={`/account/orders/${order._id.toString()}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#B98E86] underline"
                        >
                          Details <ArrowRight size={13} />
                        </Link>
                        <Link
                          href={`/track-order?trackingId=${encodeURIComponent(order.trackingId)}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#B98E86] underline"
                        >
                          Track <ArrowUpRight size={13} />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="px-5 py-9 text-center sm:px-8 sm:py-12">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E8D5D0]/55">
                    <ShoppingBag size={20} />
                  </div>

                  <h3 className="mt-4 font-serif text-lg">No orders yet</h3>

                  <p className="mx-auto mt-2 max-w-xs text-xs leading-6 text-[#49372D]/60">
                    Your purchases and order updates will appear here once you
                    place your first order.
                  </p>

                  <Link
                    href="/shop"
                    className="mt-5 inline-flex items-center gap-2 bg-[#49372D] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#FCFAF6] transition hover:bg-[#B98E86]"
                  >
                    Explore collection
                    <ArrowRight size={14} />
                  </Link>
                </div>
              )}
            </section>

            {/* Support */}
            <section className="flex flex-col gap-4 border border-[#B98E86]/20 bg-[#E8D5D0]/45 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-start gap-3">
                <Headphones
                  size={19}
                  className="mt-0.5 shrink-0 text-[#927168]"
                />
                <div>
                  <h3 className="text-sm font-medium">Need a little help?</h3>
                  <p className="mt-1 text-xs leading-5 text-[#49372D]/65">
                    Our team is here if you need assistance.
                  </p>
                </div>
              </div>

              <Link
                href="/contact"
                className="inline-flex w-fit items-center gap-2 text-xs font-semibold transition hover:text-[#B98E86]"
              >
                Contact support
                <ArrowUpRight size={15} />
              </Link>
            </section>
          </div>
        </div>

        <div className="mt-10 border-t border-[#B98E86]/20 pt-5 text-center">
          <p className="text-[9px] uppercase tracking-[0.2em] text-[#49372D]/40">
            K.Collection · Designed with care
          </p>
        </div>
      </div>
    </main>
  );
}
