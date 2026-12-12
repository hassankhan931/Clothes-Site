"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, LoaderCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function LogoutButton() {
  const router = useRouter();
  const { signOut } = useAuth();

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSignOut() {
    setError("");
    setIsSubmitting(true);

    try {
      await signOut();
      router.replace("/");
      router.refresh();
    } catch (signOutError) {
      setError(signOutError.message || "Unable to sign out right now.");
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleSignOut}
        disabled={isSubmitting}
        className="flex w-full items-center justify-center gap-3 border border-[#B98E86]/35 px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#49372D] transition duration-300 hover:border-[#49372D] hover:bg-[#49372D] hover:text-[#FCFAF6] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? (
          <LoaderCircle size={15} className="animate-spin" />
        ) : (
          <LogOut size={15} />
        )}

        {isSubmitting ? "Signing out..." : "Sign out"}
      </button>

      {error && (
        <p
          role="alert"
          className="mt-3 border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-800"
        >
          {error}
        </p>
      )}
    </div>
  );
}
