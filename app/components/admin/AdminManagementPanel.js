"use client";

import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, ShieldCheck, UserMinus, UserPlus } from "lucide-react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    cache: "no-store",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "The request could not be completed.");
  }
  return data;
}

export default function AdminManagementPanel() {
  const [admins, setAdmins] = useState([]);
  const [currentAdminId, setCurrentAdminId] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [demotingId, setDemotingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadAdmins = useCallback(
    (signal) => requestJson("/api/admin/admins", { signal }),
    [],
  );

  const applyAdminList = useCallback((data) => {
    setAdmins(data.admins || []);
    setCurrentAdminId(data.currentAdminId || "");
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    loadAdmins(controller.signal)
      .then((data) => {
        if (active) applyAdminList(data);
      })
      .catch((loadError) => {
        if (active && !controller.signal.aborted) {
          setError(loadError.message || "Unable to load admin accounts.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [applyAdminList, loadAdmins]);

  async function promoteAdmin(event) {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (
      normalizedEmail.length > 254 ||
      !EMAIL_PATTERN.test(normalizedEmail)
    ) {
      setError("Enter a valid registered email address.");
      setNotice("");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");
    try {
      const data = await requestJson("/api/admin/admins", {
        method: "POST",
        body: JSON.stringify({ email: normalizedEmail }),
      });
      setNotice(data.message || "Admin access granted.");
      setEmail("");
      try {
        applyAdminList(await loadAdmins());
      } catch (refreshError) {
        setError(
          `Promoted successfully, but the admin list could not refresh: ${refreshError.message}`,
        );
      }
    } catch (saveError) {
      setError(saveError.message || "Unable to promote this account.");
    } finally {
      setSaving(false);
    }
  }

  async function demoteAdmin(admin) {
    if (
      admin.id === currentAdminId ||
      admins.length <= 1 ||
      !window.confirm(
        `Remove admin access from ${admin.email}? They will need to sign in again if their role is changed later.`,
      )
    ) {
      return;
    }

    setDemotingId(admin.id);
    setError("");
    setNotice("");
    try {
      const data = await requestJson(
        `/api/admin/admins/${encodeURIComponent(admin.id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ role: "customer" }),
        },
      );
      setNotice(data.message || "Admin access removed.");
      try {
        applyAdminList(await loadAdmins());
      } catch (refreshError) {
        setError(
          `Admin access was removed, but the list could not refresh: ${refreshError.message}`,
        );
      }
    } catch (demoteError) {
      setError(demoteError.message || "Unable to demote this admin.");
    } finally {
      setDemotingId("");
    }
  }

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-[#49372D]/10 bg-[#FCFAF6] p-4 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#E8D5D0]">
            <ShieldCheck size={19} />
          </span>
          <div>
            <h2 className="font-serif text-xl">Admin access</h2>
            <p className="mt-1 text-xs leading-5 text-[#49372D]/65">
              Promote an existing customer account. The account owner must sign
              in again before the new admin access takes effect.
            </p>
          </div>
        </div>

        <form
          onSubmit={promoteAdmin}
          className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]"
        >
          <label className="grid gap-1.5 text-xs font-medium">
            Registered account email
            <input
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="customer@example.com"
              className="min-h-11 w-full rounded-lg border border-[#49372D]/15 bg-white px-3 text-sm outline-none focus:border-[#B98E86]"
            />
          </label>
          <button
            type="submit"
            disabled={saving || loading}
            className="inline-flex min-h-11 items-center justify-center gap-2 self-end rounded-lg bg-[#49372D] px-4 text-xs font-semibold text-[#FCFAF6] hover:bg-[#705448] disabled:cursor-wait disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <UserPlus size={15} />
            )}
            Promote to Admin
          </button>
        </form>

        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-900">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">
            {notice}
          </p>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#49372D]/10 bg-[#FCFAF6]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#49372D]/10 px-4 py-4 sm:px-6">
          <div>
            <h2 className="font-serif text-xl">Existing admins</h2>
            <p className="mt-1 text-xs text-[#49372D]/60">
              {admins.length} {admins.length === 1 ? "admin account" : "admin accounts"}
            </p>
          </div>
          {loading && (
            <LoaderCircle
              size={18}
              aria-label="Loading admin accounts"
              className="animate-spin text-[#B98E86]"
            />
          )}
        </div>

        {loading ? (
          <p className="px-4 py-8 text-center text-sm text-[#49372D]/60">
            Loading admin accounts…
          </p>
        ) : admins.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-[#49372D]/60">
            No admin accounts were found.
          </p>
        ) : (
          <ul className="divide-y divide-[#49372D]/10">
            {admins.map((admin) => {
              const isCurrentAdmin = admin.id === currentAdminId;
              const isLastAdmin = admins.length === 1;
              return (
                <li
                  key={admin.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6"
                >
                  <div className="min-w-0">
                    <p className="break-all text-sm font-medium">{admin.email}</p>
                    <p className="mt-1 text-[10px] uppercase tracking-wide text-[#49372D]/55">
                      {isCurrentAdmin ? "You" : "Administrator"}
                    </p>
                  </div>
                  {isCurrentAdmin ? (
                    <span className="text-xs text-[#49372D]/55">
                      Your account cannot be demoted here
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={isLastAdmin || demotingId === admin.id}
                      onClick={() => demoteAdmin(admin)}
                      title={isLastAdmin ? "The last admin cannot be demoted." : undefined}
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-red-300 px-3 text-xs font-semibold text-red-800 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {demotingId === admin.id ? (
                        <LoaderCircle size={14} className="animate-spin" />
                      ) : (
                        <UserMinus size={14} />
                      )}
                      Demote
                    </button>
                  )}
                  {isLastAdmin && !isCurrentAdmin && (
                    <span className="basis-full text-right text-[10px] text-[#49372D]/55">
                      The last admin cannot be demoted.
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
