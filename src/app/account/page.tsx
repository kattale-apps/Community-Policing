"use client";

import { TopBar, useLang, type TKey } from "@/lib/i18n";

const PORTALS: { href: string; title: TKey; text: TKey }[] = [
  { href: "/citizen/login", title: "portalCitizen", text: "portalCitizenText" },
  { href: "/police/login", title: "portalOfficer", text: "portalOfficerText" },
  { href: "/admin/login", title: "portalAdmin", text: "portalAdminText" },
];

export default function AccountPage() {
  const { t } = useLang();
  return <main className="mx-auto min-h-screen max-w-xl p-5 text-[#102a43]">
    <TopBar />
    <h1 className="mb-4 mt-4 text-2xl font-black">{t.signIn}</h1>
    <ul className="space-y-3">{PORTALS.map(p => <li key={p.href}>
      <a href={p.href} className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-[#176b87]">
        <span className="text-lg font-bold">{t[p.title]} →</span>
        <span className="mt-1 block text-sm text-slate-600">{t[p.text]}</span>
      </a>
    </li>)}</ul>
  </main>;
}
