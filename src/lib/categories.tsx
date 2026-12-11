"use client";

import { useEffect, useMemo, useState, type ReactElement } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { BUILTIN_CATEGORIES, type CategoryDef } from "@/convex/lib/categories";
import { useLang } from "@/lib/i18n";

export { BUILTIN_CATEGORIES, type CategoryDef };

const CACHE_KEY = "cp-categories-v1";
const BUILTIN_EMOJI = new Map(BUILTIN_CATEGORIES.map(c => [c.key, c.emoji]));
const BUILTIN_LABEL = new Map(BUILTIN_CATEGORIES.map(c => [c.key, c.label]));

// Luganda names for the built-in categories: [short name under the picture, formal name on police screens].
// TODO(translation): native-speaker review. Categories an admin adds or renames keep the admin's wording in every language.
const LG_NAMES: Record<string, [string, string]> = {
  illegal_dumping: ["Kasasiro", "Okusuula kasasiro awatakkirizibwa"],
  wetland_encroachment: ["Entobazi", "Okwesenza mu ntobazi / okuzijjuza"],
  illegal_logging: ["Okutema emiti", "Okutema emiti mu bumenyi bw'amateeka"],
  bush_burning: ["Okwokya ensiko", "Okwokya ensiko / amanda mu bumenyi bw'amateeka"],
  water_pollution: ["Okwonoona amazzi", "Okwonoona amazzi"],
  air_pollution: ["Okwonoona empewo", "Okwonoona empewo"],
  sand_mining: ["Okusima omusenyu", "Okusima omusenyu / amayinja mu bumenyi bw'amateeka"],
  wildlife_poaching: ["Okuyigga ensolo", "Okuyigga n'okutunda ensolo z'omu nsiko mu bumenyi bw'amateeka"],
  robbery: ["Obunyazi", "Obunyazi"],
  assault: ["Okukuba omuntu", "Okulumba omuntu"],
  child_abuse: ["Okutulugunya abaana", "Okutulugunya abaana"],
  other: ["Ebirala", "Ebirala"],
  illegal_fishing: ["Okuvuba okumenya amateeka", "Okuvuba mu bumenyi bw'amateeka"],
  noise_pollution: ["Oluyoogaano", "Okwonoona n'oluyoogaano"],
  plastic_bags: ["Kaveera", "Kaveera ezaawerebwa"],
  theft: ["Obubbi", "Obubbi"],
  domestic_violence: ["Ffujjo mu maka", "Obutabanguko mu maka"],
  sexual_violence: ["Okukabasanya", "Emisango gy'okukabasanya"],
  accident: ["Akabenje", "Akabenje k'oku luguudo"],
  crop_theft: ["Okubba ebirime", "Okubba ebirime"],
  livestock_theft: ["Okubba ebisolo", "Okubba ebisolo by'awaka"],
  drugs: ["Ebiragalalagala", "Ebiragalalagala"],
  suspicious_activity: ["Ekyekengerwa", "Ebikolwa ebyekengerwa"],
  land_property_dispute: ["Ettaka", "Enkaayana z'ettaka / ebintu"],
  fire: ["Omuliro", "Omuliro"],
  arson: ["Okukoleeza omuliro", "Okukoleeza omuliro mu bugenderevu"],
  terrorism: ["Obutujju", "Obutujju / okutiisatiisa kwa bbomu"],
};

function readCache(): CategoryDef[] | null {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null");
    if (!Array.isArray(parsed) || !parsed.length) return null;
    const ok = parsed.every(c => c && typeof c === "object" && typeof c.key === "string" && typeof c.label === "string" && typeof c.emoji === "string");
    return ok ? parsed as CategoryDef[] : null;
  } catch { return null; }
}

/**
 * Category list for every screen. Starts with the built-in list so the report screen works at once and offline,
 * then uses the server list (built-in + admin changes). The last server list is kept on the phone so
 * admin-added categories still show when the app is reopened without a connection.
 */
export function useCategories() {
  const { lang } = useLang();
  const live: CategoryDef[] | undefined = useQuery(api.categories.list, {});
  const [cached, setCached] = useState<CategoryDef[] | null>(null);
  useEffect(() => { setCached(readCache()); }, []);
  useEffect(() => {
    if (!live) return;
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(live)); } catch { /* storage unavailable */ }
  }, [live]);
  const all = live ?? cached ?? BUILTIN_CATEGORIES;
  return useMemo(() => {
    // byKey includes hidden categories so older reports still get their names.
    const byKey = new Map(all.map(c => [c.key, c]));
    const shown = all.filter(c => c.active);
    // A built-in category the admin has not renamed gets its name in the chosen language.
    const translated = (c: CategoryDef | undefined) => lang === "lg" && c?.builtin && BUILTIN_LABEL.get(c.key) === c.label ? LG_NAMES[c.key] : undefined;
    const fallback = (key: string) => key.replace(/_/g, " ");
    const name = (c: CategoryDef) => translated(c)?.[0] ?? c.label;
    return {
      // `all`, `main`, `more` and `byKey` hold the stored names (what admins edit); show names with name(), label() or formal().
      all,
      main: shown.filter(c => c.main),
      more: shown.filter(c => !c.main),
      byKey,
      name,
      label: (key: string) => { const c = byKey.get(key); return c ? name(c) : fallback(key); },
      formal: (key: string) => { const c = byKey.get(key); return translated(c)?.[1] ?? c?.formal ?? c?.label ?? fallback(key); },
    };
  }, [all, lang]);
}

// Small drawings for crimes with no clear emoji on older phones.
function CoffeeBeans({ className }: { className: string }) {
  return <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <g transform="rotate(-28 22 34)"><ellipse cx="22" cy="34" rx="13" ry="18" fill="#7b4a2a" /><path d="M22 17c-6 8 6 18 0 34" stroke="#3e2314" strokeWidth="3" fill="none" strokeLinecap="round" /></g>
    <g transform="rotate(24 43 30)"><ellipse cx="43" cy="30" rx="13" ry="18" fill="#9a5d36" /><path d="M43 13c-6 8 6 18 0 34" stroke="#4a2a17" strokeWidth="3" fill="none" strokeLinecap="round" /></g>
  </svg>;
}
/** A house standing in water among reeds: building in a wetland. */
function WetlandHouse({ className }: { className: string }) {
  return <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path d="M6 44c3-14 4-24 4-32M12 46c1-12 3-20 7-28M58 44c-3-14-4-24-4-32M52 46c-1-12-3-20-7-28" stroke="#4d8b31" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M18 30 32 18l14 12v14H18z" fill="#f4e1c1" stroke="#8a5a2b" strokeWidth="2" strokeLinejoin="round" />
    <path d="M15 31 32 16l17 15" stroke="#c0392b" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="28" y="34" width="8" height="10" fill="#8a5a2b" />
    <path d="M2 48q5-4 10 0t10 0 10 0 10 0 10 0 10 0v14H2z" fill="#3b8fd1" />
    <path d="M6 55q4-3 8 0t8 0M36 56q4-3 8 0t8 0" stroke="#bfe1fb" strokeWidth="2" fill="none" strokeLinecap="round" />
  </svg>;
}
/** A cut tree stump with an axe: illegal tree cutting. */
function TreeStumpAxe({ className }: { className: string }) {
  return <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path d="M14 58V36h22v22z" fill="#8a5a2b" />
    <ellipse cx="25" cy="36" rx="11" ry="4" fill="#e9c58f" stroke="#8a5a2b" strokeWidth="2" />
    <path d="M25 36m-6 0a6 2 0 1 0 12 0a6 2 0 1 0-12 0" fill="none" stroke="#b9874f" strokeWidth="1.5" />
    <path d="M8 58h50" stroke="#4d8b31" strokeWidth="4" strokeLinecap="round" />
    <path d="M37 39 56 10" stroke="#7b4a2a" strokeWidth="4" strokeLinecap="round" />
    <path d="M47 13c6-8 14-6 14 2-5-1-8 2-9 7z" fill="#9aa5b1" stroke="#4b5563" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>;
}
const DRAWN: Record<string, (p: { className: string }) => ReactElement> = { crop_theft: CoffeeBeans, wetland_encroachment: WetlandHouse, illegal_logging: TreeStumpAxe };

function pictureCount(emoji: string) {
  try { return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(emoji)].length; }
  catch { return [...emoji].length > 2 ? 2 : 1; }
}

/** Tile picture: the drawing for built-in categories that have one (unless an admin changed the emoji), else the emoji. */
export function CategoryIcon({ cat, size }: { cat: Pick<CategoryDef, "key" | "emoji"> | undefined; size: "lg" | "sm" }) {
  if (!cat) return <span aria-hidden="true">❔</span>;
  const Drawing = DRAWN[cat.key];
  if (Drawing && BUILTIN_EMOJI.get(cat.key) === cat.emoji) return <Drawing className={size === "lg" ? "h-12 w-12" : "inline h-5 w-5 align-text-bottom"} />;
  // Two-picture tiles (e.g. house + fire) are a size smaller so they stay on one line.
  const large = pictureCount(cat.emoji) > 1 ? "whitespace-nowrap text-4xl" : "text-5xl";
  return <span className={size === "lg" ? large : "whitespace-nowrap"} aria-hidden="true">{cat.emoji}</span>;
}
