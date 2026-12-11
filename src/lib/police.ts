// Formal wording and response-time rules for police and admin screens (see apprules.md, "Professional standard").
// Text comes from the language file, so these helpers take the current dictionary (`t` from useLang()).

import { BUILTIN_CATEGORIES } from "@/convex/lib/categories";
import { LANGUAGES, fill, type Dict, type TKey } from "@/lib/i18n";

export type Priority = "p1" | "p2" | "p3" | "p4";
const EN = LANGUAGES.en.dict;

/** Minutes allowed before the first police response. Keep in sync with PRIORITY_TARGET_MIN in convex/reports.ts. */
export const PRIORITY: Record<Priority, { short: string; targetMin: number; badge: string }> = {
  p1: { short: "P1", targetMin: 30, badge: "bg-red-700 text-white" },
  p2: { short: "P2", targetMin: 120, badge: "bg-amber-500 text-slate-950" },
  p3: { short: "P3", targetMin: 1440, badge: "bg-slate-600 text-white" },
  p4: { short: "P4", targetMin: 4320, badge: "bg-slate-300 text-slate-900" },
};
export const priorityLabel = (p: Priority, t: Dict = EN) => t[`priority_${p}` as TKey];

/** Formal English names of the built-in categories. Screens use useCategories().formal(), which also translates. */
export const CATEGORY_LABEL: Record<string, string> = Object.fromEntries(BUILTIN_CATEGORIES.map(c => [c.key, c.formal ?? c.label]));

export const STATUSES = ["received", "seen", "assigned", "en_route", "closed", "duplicate", "false"] as const;
export type Status = typeof STATUSES[number];
/** Status name in the current language; unknown values are shown as stored. */
export const statusLabel = (status: string, t: Dict = EN) =>
  (STATUSES as readonly string[]).includes(status) ? t[`status_${status}` as TKey] : status.replaceAll("_", " ");

export function elapsed(ms: number, t: Dict = EN) {
  const m = Math.max(0, Math.round(ms / 60_000));
  if (m < 60) return fill(t.timeMin, { m });
  if (m < 1440) return fill(t.timeHour, { h: Math.floor(m / 60), m: m % 60 });
  return fill(t.timeDay, { d: Math.floor(m / 1440), h: Math.floor((m % 1440) / 60) });
}

/** Response timer shown on open incidents: on time, due soon (last 25%), or overdue. */
export function responseState(createdAt: number, firstResponseAt: number | undefined, priority: Priority, now: number, t: Dict = EN) {
  const target = PRIORITY[priority].targetMin * 60_000;
  if (firstResponseAt) {
    const took = firstResponseAt - createdAt;
    return { overdue: false, text: fill(t.firstResponseAfter, { took: elapsed(took, t), target: elapsed(target, t) }), tone: took > target ? "bg-amber-50 text-amber-900" : "bg-emerald-50 text-emerald-900" };
  }
  const left = createdAt + target - now;
  if (left < 0) return { overdue: true, text: fill(t.responseOverdue, { t: elapsed(-left, t) }), tone: "bg-red-50 text-red-800" };
  if (left < target * 0.25) return { overdue: false, text: fill(t.responseDue, { t: elapsed(left, t) }), tone: "bg-amber-50 text-amber-900" };
  return { overdue: false, text: fill(t.responseDue, { t: elapsed(left, t) }), tone: "bg-slate-100 text-slate-700" };
}
