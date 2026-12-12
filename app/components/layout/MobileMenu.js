"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "../../lib/next-link";
import {
  BagIcon,
  CloseIcon,
  FacebookIcon,
  HeartIcon,
  InstagramIcon,
  PinterestIcon,
  UserIcon,
  YoutubeIcon,
} from "../common/Icons";

const EASE = [0.22, 1, 0.36, 1];

const shopLinks = [
  { label: "Eastern Wear", href: "/category/eastern-wear" },
  { label: "Western Wear", href: "/category/western-wear" },
  { label: "New Arrivals", href: "/shop" },
];

const utilityLinks = [
  { label: "Account", href: "/account", Icon: UserIcon },
  { label: "Wishlist", href: "/wishlist", Icon: HeartIcon },
  { label: "Bag", href: "/cart", Icon: BagIcon },
];

const socials = [
  { label: "Instagram", Icon: InstagramIcon },
  { label: "Facebook", Icon: FacebookIcon },
  { label: "Pinterest", Icon: PinterestIcon },
  { label: "YouTube", Icon: YoutubeIcon },
];

export default function MobileMenu({ open, onClose, links, activePath = "/" }) {
  const closeRef = useRef(null);

  // Lock page scroll, close on Escape, move focus into the drawer.
  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <motion.button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={onClose}
            className="absolute inset-0 h-full w-full cursor-default bg-espresso/45 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Main menu"
            className="absolute inset-y-0 left-0 flex w-[88%] max-w-[390px] flex-col overflow-y-auto bg-ivory shadow-2xl"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-espresso/10 px-5">
              <span className="font-serif text-xl tracking-[0.2em]">
                K.COLLECTION
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-blush/60"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Mobile" className="px-5 pt-6">
              <ul>
                {links.map((link, i) => (
                  <motion.li
                    key={link.href}
                    initial={{ opacity: 0, x: -18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: 0.12 + i * 0.06,
                      duration: 0.5,
                      ease: EASE,
                    }}
                    className="border-b border-espresso/10"
                  >
                    <Link
                      href={link.href}
                      onClick={onClose}
                      aria-current={
                        activePath === link.href ? "page" : undefined
                      }
                      className="flex min-h-14 items-center justify-between font-serif text-[1.85rem]"
                    >
                      {link.label}
                      {activePath === link.href && (
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-rose"
                        />
                      )}
                    </Link>
                  </motion.li>
                ))}
              </ul>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.5 }}
                className="mt-7"
              >
                <p className="mb-3 text-[0.7rem] font-medium uppercase tracking-[0.26em] text-espresso/60">
                  Shop by category
                </p>
                <ul className="space-y-1">
                  {shopLinks.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        onClick={onClose}
                        className="flex min-h-11 items-center text-[0.95rem] text-espresso/85"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </nav>

            <div className="mt-auto px-5 pb-7 pt-8">
              <div className="grid grid-cols-3 gap-2">
                {utilityLinks.map(({ label, href, Icon }) => (
                  <Link
                    key={label}
                    href={href}
                    onClick={onClose}
                    className="flex min-h-[4.25rem] flex-col items-center justify-center gap-1.5 bg-cream text-xs transition-colors hover:bg-blush/60"
                  >
                    <Icon className="h-5 w-5" />
                    {label}
                  </Link>
                ))}
              </div>
              <div className="mt-6 flex items-center justify-between">
                <p className="text-xs text-espresso/70">
                  Free shipping on orders above $100
                </p>
                <ul className="flex gap-1">
                  {socials.map(({ label, Icon }) => (
                    <li key={label}>
                      <a
                        href="#"
                        aria-label={label}
                        className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-blush/60"
                      >
                        <Icon className="h-[1.1rem] w-[1.1rem]" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
