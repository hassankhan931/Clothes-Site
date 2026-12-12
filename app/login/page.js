"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function getPostAuthDestination() {
  const requested = new URLSearchParams(window.location.search).get("next");

  if (!requested?.startsWith("/") || requested.startsWith("//")) {
    return "/";
  }

  const destination = new URL(requested, window.location.origin);
  if (destination.origin !== window.location.origin) return "/";

  return `${destination.pathname}${destination.search}${destination.hash}`;
}

export default function LoginPage() {
  const router = useRouter();
  const { setAuthenticatedUser } = useAuth();
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");

  const isLogin = mode === "login";

  function handleChange(e) {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setMessage("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSubmitting) return;
    setMessage("");

    if (!isLogin && form.password !== form.confirmPassword) {
      setMessage("Your passwords do not match.");
      return;
    }

    if (!isLogin && !form.name.trim()) {
      setMessage("Enter your full name.");
      return;
    }

    if (form.password.length < 8 || form.password.length > 128) {
      setMessage("Password must be between 8 and 128 characters.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(
        isLogin ? "/api/auth/login" : "/api/auth/register",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({
            ...(isLogin ? {} : { name: form.name.trim() }),
            email: form.email.trim(),
            password: form.password,
          }),
        },
      );
      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.user) {
        setMessage(data.error || "Unable to complete your request.");
        return;
      }

      setAuthenticatedUser(data.user);
      setMessage(
        isLogin
          ? "Signed in successfully. Redirecting..."
          : "Account created successfully. Redirecting...",
      );

      await new Promise((resolve) => window.setTimeout(resolve, 700));
      router.replace(getPostAuthDestination());
    } catch {
      setMessage("Unable to reach the authentication service. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function switchMode(nextMode) {
    if (isSubmitting) return;
    setMode(nextMode);
    setMessage("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  }

  const inputClass =
    "w-full bg-transparent py-3.5 pl-11 pr-11 text-sm text-[#49372D] outline-none placeholder:text-[#49372D]/40";

  return (
    <main className="min-h-[calc(100vh-80px)] bg-[#F5F0E8] px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-sm bg-[#FCFAF6] shadow-[0_25px_80px_-35px_rgba(73,55,45,0.25)] lg:min-h-[680px] lg:grid-cols-2">
        {/* Visual side */}
        <div className="relative hidden overflow-hidden bg-[#49372D] lg:block">
          <img
            src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1200&q=90"
            alt="Elegant luxury fashion collection"
            className="absolute inset-0 h-full w-full object-cover opacity-75"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#241913]/90 via-[#49372D]/20 to-[#49372D]/10" />

          <div className="absolute inset-0 flex flex-col justify-between p-12 text-[#FCFAF6]">
            <Link
              href="/"
              className="flex w-fit items-center gap-2 text-xs uppercase tracking-[0.25em] transition-opacity hover:opacity-70"
            >
              <ArrowLeft size={15} />
              Back to store
            </Link>

            <div className="max-w-md">
              <Sparkles className="mb-6 h-6 w-6 text-[#E8D5D0]" />

              <p className="mb-4 text-[10px] uppercase tracking-[0.35em] text-[#E8D5D0]">
                The K.Collection Experience
              </p>

              <h2 className="font-serif text-5xl leading-[1.15]">
                Elegance is
                <br />
                in every detail.
              </h2>

              <p className="mt-6 max-w-sm text-sm leading-7 text-[#FCFAF6]/75">
                Discover thoughtfully selected styles, timeless silhouettes and
                a wardrobe that feels uniquely yours.
              </p>

              <div className="mt-10 h-px w-16 bg-[#E8D5D0]/70" />

              <p className="mt-5 text-[10px] uppercase tracking-[0.25em] text-[#FCFAF6]/60">
                K.COLLECTION — Designed to be timeless
              </p>
            </div>
          </div>
        </div>

        {/* Form side */}
        <div className="flex items-center justify-center px-5 py-10 sm:px-12 lg:px-14">
          <div className="w-full max-w-md">
            <Link
              href="/"
              className="mb-12 block text-center font-serif text-2xl tracking-[0.22em] text-[#49372D] lg:hidden"
            >
              K.COLLECTION
            </Link>

            <div className="mb-9 text-center">
              <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.3em] text-[#B98E86]">
                Welcome to K.Collection
              </p>

              <AnimatePresence mode="wait">
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <h1 className="font-serif text-4xl text-[#49372D] sm:text-5xl">
                    {isLogin ? "Welcome Back" : "Create Account"}
                  </h1>

                  <p className="mt-4 text-sm leading-6 text-[#49372D]/60">
                    {isLogin
                      ? "Sign in to continue your K.Collection experience."
                      : "Join us and discover a more personal shopping experience."}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Mode switch */}
            <div className="mb-8 grid grid-cols-2 border-b border-[#49372D]/15">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => switchMode("login")}
                className={`relative py-3 text-xs font-medium uppercase tracking-[0.18em] transition-colors ${
                  isLogin
                    ? "text-[#49372D]"
                    : "text-[#49372D]/40 hover:text-[#49372D]"
                }`}
              >
                Sign In
                {isLogin && (
                  <motion.span
                    layoutId="active-tab"
                    className="absolute bottom-[-1px] left-0 h-[2px] w-full bg-[#B98E86]"
                  />
                )}
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => switchMode("register")}
                className={`relative py-3 text-xs font-medium uppercase tracking-[0.18em] transition-colors ${
                  !isLogin
                    ? "text-[#49372D]"
                    : "text-[#49372D]/40 hover:text-[#49372D]"
                }`}
              >
                Create Account
                {!isLogin && (
                  <motion.span
                    layoutId="active-tab"
                    className="absolute bottom-[-1px] left-0 h-[2px] w-full bg-[#B98E86]"
                  />
                )}
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              aria-busy={isSubmitting}
              className="space-y-5"
            >
              <AnimatePresence initial={false}>
                {!isLogin && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#49372D]/75">
                      Full Name
                    </label>

                    <div className="flex items-center border border-[#49372D]/15 bg-white/50 transition-colors focus-within:border-[#B98E86]">
                      <UserRound className="ml-4 h-4 w-4 shrink-0 text-[#B98E86]" />
                      <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        autoComplete="name"
                        required={!isLogin}
                        className={inputClass}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#49372D]/75">
                  Email Address
                </label>

                <div className="flex items-center border border-[#49372D]/15 bg-white/50 transition-colors focus-within:border-[#B98E86]">
                  <Mail className="ml-4 h-4 w-4 shrink-0 text-[#B98E86]" />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#49372D]/75">
                  Password
                </label>

                <div className="flex items-center border border-[#49372D]/15 bg-white/50 transition-colors focus-within:border-[#B98E86]">
                  <LockKeyhole className="ml-4 h-4 w-4 shrink-0 text-[#B98E86]" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete={isLogin ? "current-password" : "new-password"}
                    minLength={8}
                    required
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="mr-4 text-[#49372D]/45 transition-colors hover:text-[#49372D]"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {!isLogin && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#49372D]/75">
                      Confirm Password
                    </label>

                    <div className="flex items-center border border-[#49372D]/15 bg-white/50 transition-colors focus-within:border-[#B98E86]">
                      <LockKeyhole className="ml-4 h-4 w-4 shrink-0 text-[#B98E86]" />
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        placeholder="Confirm your password"
                        autoComplete="new-password"
                        minLength={8}
                        required={!isLogin}
                        className={inputClass}
                      />

                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                        className="mr-4 text-[#49372D]/45 transition-colors hover:text-[#49372D]"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {isLogin && (
                <div className="flex justify-end">
                  <Link
                    href="/forgot-password"
                    className="text-xs text-[#B98E86] transition-colors hover:text-[#49372D]"
                  >
                    Forgot password?
                  </Link>
                </div>
              )}

              {message && (
                <p
                  role="status"
                  aria-live="polite"
                  className="border border-[#B98E86]/30 bg-[#E8D5D0]/30 px-4 py-3 text-xs leading-5 text-[#49372D]"
                >
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="group flex w-full items-center justify-center gap-3 bg-[#49372D] px-6 py-4 text-xs font-medium uppercase tracking-[0.2em] text-[#FCFAF6] transition-colors duration-300 hover:bg-[#B98E86]"
              >
                {isSubmitting
                  ? isLogin
                    ? "Signing In..."
                    : "Creating Account..."
                  : isLogin
                    ? "Sign In"
                    : "Create My Account"}
                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>
            </form>

            <p className="mt-8 text-center text-xs text-[#49372D]/60">
              {isLogin ? "New to K.Collection?" : "Already have an account?"}{" "}
              <button
                type="button"
                onClick={() => switchMode(isLogin ? "register" : "login")}
                className="font-semibold text-[#B98E86] underline-offset-4 transition-colors hover:text-[#49372D] hover:underline"
              >
                {isLogin ? "Create an account" : "Sign in"}
              </button>
            </p>

            <div className="mt-10 flex items-center justify-center gap-2 text-[9px] uppercase tracking-[0.2em] text-[#49372D]/40">
              <LockKeyhole size={12} />
              Your account experience starts here
            </div>

            <Link
              href="/"
              className="mt-7 flex items-center justify-center gap-2 text-xs text-[#49372D]/55 transition-colors hover:text-[#49372D] lg:hidden"
            >
              <ArrowLeft size={14} />
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
