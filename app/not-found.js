import Link from "./lib/next-link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-24 text-center">
      <p className="text-sm uppercase tracking-[0.24em] text-espresso/60">
        Page not found
      </p>
      <h1 className="mt-4 font-serif text-5xl">This page isn’t here</h1>
      <p className="mt-4 text-espresso/70">
        Try the shop or head back to the home page.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-12 items-center bg-espresso px-7 text-cream"
      >
        Back to home
      </Link>
    </section>
  );
}
