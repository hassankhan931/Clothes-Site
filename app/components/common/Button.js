"use client";

import { motion } from "framer-motion";
import Link from "../../lib/next-link";
import { cn } from "../../lib/utils";
import { ArrowRight } from "./Icons";

const base =
  "group inline-flex min-h-12 items-center justify-center gap-3 px-7 text-[0.84rem] font-medium tracking-[0.06em] transition-[background-color,color,box-shadow,border-color] duration-300";

const variants = {
  solid:
    "bg-espresso text-cream hover:bg-espresso/90 hover:shadow-[0_12px_28px_-12px_rgba(73,55,45,0.65)]",
  outline:
    "border border-espresso text-espresso hover:bg-espresso hover:text-cream",
  light: "bg-cream text-espresso hover:bg-ivory",
};

/** Primary call-to-action. Renders a link when `href` is passed, otherwise a <button>. */
export default function Button({
  href,
  children,
  variant = "solid",
  arrow = true,
  className,
  ...props
}) {
  const classes = cn(base, variants[variant], className);
  const content = (
    <>
      <span>{children}</span>
      {arrow && (
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
      )}
    </>
  );

  return (
    <motion.span
      className="inline-block max-w-full"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
    >
      {href ? (
        <Link href={href} className={classes} {...props}>
          {content}
        </Link>
      ) : (
        <button className={classes} {...props}>
          {content}
        </button>
      )}
    </motion.span>
  );
}
