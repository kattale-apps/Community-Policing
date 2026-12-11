"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useConvexAuth } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "@/convex/_generated/api";
import { useLang } from "@/lib/i18n";

export type Audience = "citizen" | "police" | "admin";

// Titles, intros and messages for each audience are in the language file (authTitle_citizen, authIntro_police, …).
const AUDIENCE = {
  citizen: { roles: ["citizen"], home: "/citizen" },
  police: { roles: ["officer", "admin", "super_admin"], home: "/police" },
  admin: { roles: ["admin", "super_admin"], home: "/super-admin" },
} as const;

/** Only same-site paths are accepted as a post-sign-in destination. */
function nextPath(fallback: string) {
  if (typeof window === "undefined") return fallback;
  const next = new URLSearchParams(window.location.search).get("next") ?? "";
  return next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

function ConfiguredAuthPanel({ audience }: { audience: Audience }) {
  const { t } = useLang();
  const config = { ...AUDIENCE[audience], title: t[`authTitle_${audience}`], intro: t[`authIntro_${audience}`], footer: t[`authFooter_${audience}`], wrongRole: t[`authWrong_${audience}`] };
  const { signIn, signOut } = useAuthActions();
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const profile = useQuery(api.profiles.me, isAuthenticated ? {} : "skip");
  const ensureCitizenProfile = useMutation(api.profiles.ensureCitizenProfile);
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const allowed = !!profile && profile.isActive && (config.roles as readonly string[]).includes(profile.role);

  // Only the citizen page creates a profile for a brand-new sign-in. Staff profiles are created by administrators.
  useEffect(() => {
    if (audience !== "citizen" || !isAuthenticated || profile !== null) return;
    ensureCitizenProfile({ displayName: mode === "signUp" ? name.trim() : undefined })
      .catch(() => setNotice(t.profileSetupFailed));
  }, [audience, isAuthenticated, profile, ensureCitizenProfile, mode, name, t]);

  useEffect(() => {
    if (allowed) window.location.replace(nextPath(config.home));
  }, [allowed, config.home]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (mode === "signUp" && name.trim().length < 2) throw new Error(t.enterName);
      if (password.length < 8) throw new Error(t.passwordTooShort);
      await signIn("password", {
        email: email.trim().toLowerCase(),
        password,
        ...(mode === "signUp" ? { name: name.trim() } : {}),
        flow: mode,
      });
      setNotice(mode === "signUp" ? t.accountCreatedOpening : t.signedInOpening);
    } catch (e) {
      // Our own checks above have a message for the user; sign-in failures get a general one.
      const own = e instanceof Error && (e.message === t.enterName || e.message === t.passwordTooShort);
      setError(own ? (e as Error).message : mode === "signUp" ? t.signUpFailed : t.wrongPassword);
    } finally {
      setBusy(false);
    }
  };

  if (authLoading || (isAuthenticated && profile === undefined)) {
    return <section className="rounded-2xl border border-[var(--line)] bg-white p-6 text-sm text-[var(--muted)]">{t.checkingSignIn}</section>;
  }

  if (isAuthenticated && allowed) {
    return <section className="rounded-2xl border border-[var(--line)] bg-white p-6 text-sm">{t.signedInAs} <strong>{profile.displayName}</strong>. {t.openingDashboard} <a className="underline" href={nextPath(config.home)}>{t.continue}</a></section>;
  }

  if (isAuthenticated && profile !== null) {
    return (
      <section className="rounded-2xl border border-red-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold">{t.signedInAs} {profile?.displayName}</h2>
        <p className="mt-2 text-sm text-red-800">{profile?.isActive === false ? t.accountDisabled : config.wrongRole}</p>
        <button type="button" onClick={() => void signOut()} className="mt-4 min-h-11 rounded-xl border border-[var(--line)] px-4 text-sm font-bold hover:bg-slate-50">{t.signOut}</button>
      </section>
    );
  }

  if (isAuthenticated && audience !== "citizen") {
    return (
      <section className="rounded-2xl border border-red-200 bg-white p-5 shadow-sm sm:p-6">
        <p className="text-sm text-red-800">{config.wrongRole}</p>
        <button type="button" onClick={() => void signOut()} className="mt-4 min-h-11 rounded-xl border border-[var(--line)] px-4 text-sm font-bold hover:bg-slate-50">{t.signOut}</button>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-xl font-bold">{config.title}</h2>
      <p className="mt-1 text-sm text-[var(--muted)]">{config.intro}</p>

      {audience === "citizen" && <div className="mt-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
        <button type="button" onClick={() => { setMode("signIn"); setError(""); }} className={`min-h-10 rounded-lg text-sm font-semibold ${mode === "signIn" ? "bg-white text-[#102a43] shadow-sm" : "text-slate-600"}`}>
          {t.signIn}
        </button>
        <button type="button" onClick={() => { setMode("signUp"); setError(""); }} className={`min-h-10 rounded-lg text-sm font-semibold ${mode === "signUp" ? "bg-white text-[#102a43] shadow-sm" : "text-slate-600"}`}>
          {t.createAccount}
        </button>
      </div>}

      <form onSubmit={submit} className="mt-5 space-y-4">
        {mode === "signUp" && (
          <label className="block text-sm font-semibold">
            {t.fullName}
            <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required minLength={2} maxLength={120} className="mt-1.5 min-h-12 w-full rounded-xl border border-[var(--line)] bg-white px-3 font-normal outline-none focus:border-[#176b87] focus:ring-2 focus:ring-cyan-100" placeholder={t.enterNamePh} />
          </label>
        )}
        <label className="block text-sm font-semibold">
          {t.email}
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required className="mt-1.5 min-h-12 w-full rounded-xl border border-[var(--line)] bg-white px-3 font-normal outline-none focus:border-[#176b87] focus:ring-2 focus:ring-cyan-100" placeholder="you@example.com" />
        </label>
        <label className="block text-sm font-semibold">
          {t.password}
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "signUp" ? "new-password" : "current-password"} minLength={8} required className="mt-1.5 min-h-12 w-full rounded-xl border border-[var(--line)] bg-white px-3 font-normal outline-none focus:border-[#176b87] focus:ring-2 focus:ring-cyan-100" placeholder={t.passwordPh} />
        </label>

        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        {notice && <p role="status" className="rounded-xl bg-cyan-50 p-3 text-sm text-cyan-900">{notice}</p>}

        <button type="submit" disabled={busy} className="min-h-12 w-full rounded-xl bg-[#102a43] px-4 text-sm font-bold text-white transition hover:bg-[#176b87] disabled:cursor-wait disabled:opacity-60">
          {busy ? t.pleaseWait : mode === "signUp" ? t.createAccount : t.signIn}
        </button>
      </form>

      <p className="mt-4 text-xs leading-5 text-[var(--muted)]">{config.footer}</p>
    </section>
  );
}

export default function AuthPanel({ enabled = true, audience }: { enabled?: boolean; audience: Audience }) {
  const { t } = useLang();
  if (!enabled) {
    return (
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
        <h2 className="font-bold text-amber-950">{t.authSetupTitle}</h2>
        <p className="mt-2 text-sm leading-6 text-amber-900">
          {t.authSetupText}
        </p>
      </section>
    );
  }
  return <ConfiguredAuthPanel audience={audience} />;
}
