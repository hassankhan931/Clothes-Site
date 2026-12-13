import { cn } from "../../lib/utils";
import Reveal from "./Reveal";

/**
 * Section title.
 *  - variant "lines": centred title flanked by thin rules (as in the reference design)
 *  - variant "left":  eyebrow + left-aligned title
 */
export default function SectionHeading({
  title,
  eyebrow,
  subtitle,
  variant = "lines",
  className,
  id,
}) {
  if (variant === "left") {
    return (
      <Reveal className={className}>
        {eyebrow && (
          <p className="mb-4 text-[0.72rem] font-medium uppercase tracking-[0.28em] text-espresso/70">
            {eyebrow}
          </p>
        )}
        <h2 id={id} className="font-serif text-4xl leading-[1.08] sm:text-5xl">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-5 max-w-md text-[0.97rem] leading-relaxed text-espresso/75">
            {subtitle}
          </p>
        )}
      </Reveal>
    );
  }

  return (
    <Reveal className={cn("mb-9 md:mb-12", className)}>
      <div className="flex items-center gap-4 sm:gap-8">
        <span aria-hidden="true" className="h-px flex-1 bg-espresso/25" />
        <h2
          id={id}
          className="text-center font-serif text-3xl sm:text-4xl md:text-[2.6rem]"
        >
          {title}
        </h2>
        <span aria-hidden="true" className="h-px flex-1 bg-espresso/25" />
      </div>
      {subtitle && (
        <p className="mx-auto mt-3 max-w-md text-center text-[0.95rem] text-espresso/75">
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}
