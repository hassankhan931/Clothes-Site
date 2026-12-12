import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-5 py-16 text-center text-[#49372D]">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B98E86]">
        403 · Access denied
      </p>
      <h1 className="mt-3 font-serif text-3xl">
        This account does not have administrator access.
      </h1>
      <Link
        href="/"
        className="mt-6 bg-[#49372D] px-5 py-3 text-xs font-semibold text-[#FCFAF6]"
      >
        Return to the store
      </Link>
    </main>
  );
}
