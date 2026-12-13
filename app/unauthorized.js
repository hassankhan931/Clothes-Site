import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-5 py-16 text-center text-[#49372D]">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B98E86]">
        401 · Sign in required
      </p>
      <h1 className="mt-3 font-serif text-3xl">Please sign in to continue.</h1>
      <Link
        href="/login?next=%2Fadmin"
        className="mt-6 bg-[#49372D] px-5 py-3 text-xs font-semibold text-[#FCFAF6]"
      >
        Sign in
      </Link>
    </main>
  );
}
