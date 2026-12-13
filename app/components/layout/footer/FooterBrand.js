import Link from "../../../lib/next-link";

export default function FooterBrand() {
  return (
    <div className="col-span-2 lg:col-span-1">
      <Link
        href="/"
        className="inline-block font-serif text-2xl tracking-[0.2em] transition-colors duration-300 hover:text-[#B98E86] sm:text-3xl"
      >
        K.COLLECTION
      </Link>
      <p className="mt-4 max-w-xs text-[0.95rem] leading-relaxed text-espresso/75">
        Fashion beyond seasons. Timeless pieces designed for the modern woman.
      </p>
    </div>
  );
}
