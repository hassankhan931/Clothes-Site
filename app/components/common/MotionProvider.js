"use client";

import { MotionConfig } from "framer-motion";

/** Wraps the app so all Framer Motion animations respect "reduce motion" settings. */
export default function MotionProvider({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
