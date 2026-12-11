"use client";

import AuthPanel, { type Audience } from "@/components/AuthPanel";
import { TopBar, useLang, type TKey } from "@/lib/i18n";

const OTHERS: { audience: Audience; href: string; label: TKey }[] = [
  { audience: "citizen", href: "/citizen/login", label: "citizenAccountLink" },
  { audience: "police", href: "/police/login", label: "officerSignIn" },
  { audience: "admin", href: "/admin/login", label: "adminSignIn" },
];

/** Shared frame for the three separate sign-in pages: back link, heading, panel, links to the other portals. */
export default function LoginPage({ audience }: { audience: Audience }) {
  const { t } = useLang();
  return <main className="mx-auto min-h-screen max-w-xl p-5 text-[#102a43]">
    <TopBar />
    <h1 className="mb-2 mt-4 text-2xl font-black">{t[`heading_${audience}`]}</h1>
    <p className="mb-4 text-sm text-slate-600">{t[`intro_${audience}`]}</p>
    <AuthPanel audience={audience} />
    <nav aria-label={t.otherSignIn} className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-center text-sm">
      {OTHERS.filter(o => o.audience !== audience).map(o => <a key={o.href} href={o.href} className="font-semibold underline">{t[o.label]}</a>)}
    </nav>
  </main>;
}
