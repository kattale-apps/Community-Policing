"use client";

import { LanguageToggle, useLang } from "@/lib/i18n";

/** Foot of every page: the language button, so it can be changed from any screen, and the tagline. */
export default function Footer() {
  const { t } = useLang();
  return <footer className="px-4 pb-6 pt-2 text-center text-xs text-slate-500 print:hidden">
    <div className="mb-2 flex justify-center"><LanguageToggle /></div>
    <p className="font-semibold uppercase tracking-wider">Community Policing</p>
    <p className="mt-0.5">{t.footerTagline}</p>
  </footer>;
}
