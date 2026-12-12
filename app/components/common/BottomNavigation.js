"use client";

import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import Link from "../../lib/next-link";
import { Home, ShoppingBag, UserRound, Search } from "lucide-react";

const NAV_ITEMS = [
  { label: "Home", href: "/", Icon: Home },
  { label: "Cart", href: "/cart", Icon: ShoppingBag },
  { label: "Profile", href: "/account", Icon: UserRound },
];

const SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 30,
};

export default function BottomNavigation() {
  const pathname = usePathname();

  const isActive = (href) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  function handleSearch() {
    window.dispatchEvent(new CustomEvent("open-site-search"));
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[90] flex justify-center px-4 min-[768px]:hidden">
      <nav
        aria-label="Mobile bottom navigation"
        className="pointer-events-auto flex h-[66px] w-full max-w-[360px] items-center gap-1 rounded-full border border-[#FCFAF6]/20 bg-[#49372D] p-2 shadow-[0_12px_35px_rgba(73,55,45,0.28)]"
      >
        {NAV_ITEMS.map(({ label, href, Icon }) => {
          const active = isActive(href);

          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className="relative flex h-full min-w-0 flex-1 items-center justify-center rounded-full"
            >
              {active && (
                <motion.span
                  layoutId="bottom-nav-indicator"
                  transition={SPRING}
                  className="absolute left-1/2 top-1/2 h-[46px] w-[46px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#FCFAF6]/50 bg-[#FCFAF6]/20"
                />
              )}

              <motion.span
                animate={{
                  scale: active ? 1.1 : 1,
                  color: active ? "#FCFAF6" : "#F5E6D5",
                }}
                transition={{ duration: 0.2 }}
                className="relative z-10 flex items-center justify-center"
              >
                <Icon size={23} strokeWidth={active ? 2.5 : 2} />
              </motion.span>
            </Link>
          );
        })}

        <span
          aria-hidden="true"
          className="mx-1 h-7 w-px shrink-0 bg-[#FCFAF6]/30"
        />

        <button
          type="button"
          onClick={handleSearch}
          aria-label="Open search"
          className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full text-[#FCFAF6] transition-colors duration-200 hover:bg-white/15 active:scale-90"
        >
          <Search size={23} strokeWidth={2.1} />
        </button>
      </nav>
    </div>
  );
}
