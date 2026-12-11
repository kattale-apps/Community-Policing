"use client";

import { useState } from "react";
import { useAction, useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { ArrowDown, ArrowRightLeft, ArrowUp, ChevronDown, ChevronUp, FileText, KeyRound, Lock, Plus, Tags, UserPlus, UserX } from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import PoliceShell from "@/components/PoliceShell";
import StationOptions from "@/components/StationOptions";
import { errorMessage } from "@/lib/errors";
import { PRIORITY, priorityLabel, statusLabel, type Priority } from "@/lib/police";
import { fill, useLang, type Dict, type TKey } from "@/lib/i18n";
import { CategoryIcon, useCategories, type CategoryDef } from "@/lib/categories";

type User = FunctionReturnType<typeof api.superAdmin.listUsers>[number];
const roleLabel = (role: string, t: Dict) => t[`role_${role}` as TKey] ?? role;
// Saved in English in the case record; shown in the chosen language.
const HANDOVER_REASONS = ["Officer relieved of duty", "Officer transferred", "Officer on leave", "Officer suspended pending inquiry", "Workload redistribution"];
const btn = "flex min-h-10 items-center justify-center gap-1.5 rounded border px-3 text-sm font-medium disabled:opacity-40";
const fmt = (t: number, locale: string) => new Date(t).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" });

function AdminOnly() { const { t } = useLang(); return <p className="p-6 text-sm text-slate-700">{t.adminOnly}</p>; }

export default function SuperAdminPage() {
  // Commanders/admins manage incident categories; personnel administration stays with super-admins.
  return <PoliceShell active="admin">{profile => profile.role === "super_admin"
    ? <><Administration selfId={profile._id} /><div className="mx-auto max-w-4xl px-4 pb-8"><Categories /></div></>
    : profile.role === "admin"
      ? <div className="mx-auto max-w-4xl px-4 py-4"><Categories /></div>
      : <AdminOnly />}</PoliceShell>;
}

function Administration({ selfId }: { selfId: Id<"userProfiles"> }) {
  const users = useQuery(api.superAdmin.listUsers, {});
  const { t } = useLang();
  const [filter, setFilter] = useState<"staff" | "all">("staff");
  const [openId, setOpenId] = useState<string | null>(null);
  const shown = (users ?? []).filter(u => filter === "all" || u.role !== "citizen").sort((a, b) => a.displayName.localeCompare(b.displayName));

  return <main className="mx-auto max-w-4xl space-y-4 px-4 py-4">
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div><h1 className="text-xl font-semibold">{t.personnelAdmin}</h1><p className="text-sm text-slate-600">{t.personnelIntro}</p></div>
      <select aria-label={t.show} value={filter} onChange={e => setFilter(e.target.value as "staff" | "all")} className="min-h-10 rounded border border-slate-300 bg-white px-2 text-sm"><option value="staff">{t.policePersonnel}</option><option value="all">{t.allAccounts}</option></select>
    </div>
    <p className="flex items-start gap-2 rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"><Lock size={15} className="mt-0.5 shrink-0" aria-hidden="true" />{t.passwordNote}</p>
    <AddStaff />
    {!users && <p className="text-sm text-slate-600">{t.loadingPersonnel}</p>}
    <ul className="space-y-2">{shown.map(u => <li key={u._id} className="overflow-hidden rounded border border-slate-300 bg-white">
      <button onClick={() => setOpenId(openId === u._id ? null : u._id)} aria-expanded={openId === u._id} className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left">
        <div className="min-w-0">
          <p className="truncate font-medium">{u.displayName}{u.badgeNumber && <span className="text-slate-500"> · {u.badgeNumber}</span>}</p>
          <p className="truncate text-xs text-slate-600">{roleLabel(u.role, t)} · {u.station ?? t.noStation}{u.district ? `, ${u.district}` : ""}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-xs">
          {u.role !== "citizen" && <span className={`rounded px-1.5 py-0.5 ${u.openCases ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-700"}`}>{fill(t.nOpen, { n: u.openCases })}</span>}
          <span className={`rounded border px-1.5 py-0.5 ${u.isActive ? "border-slate-300 text-slate-700" : "border-red-300 bg-red-50 text-red-800"}`}>{u.isActive ? t.active : t.disabled}</span>
          {openId === u._id ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
        </div>
      </button>
      {openId === u._id && <UserPanel user={u} users={users ?? []} selfId={selfId} />}
    </li>)}</ul>
    <StationReview />
  </main>;
}

const STATIONS_PER_PAGE = 15;

/** Stations imported from OpenStreetMap show as "unconfirmed" until checked and verified here. */
function StationReview() {
  const stations = useQuery(api.superAdmin.listStationsForReview, {});
  const setVerified = useMutation(api.superAdmin.setStationsVerified);
  const remove = useMutation(api.superAdmin.deleteStation);
  const { t } = useLang();
  const [district, setDistrict] = useState("");
  const [search, setSearch] = useState("");
  const [showVerified, setShowVerified] = useState(false);
  const [page, setPage] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const q = search.trim().toLowerCase();
  const inView = (stations ?? []).filter(s => s.verified === showVerified);
  // District dropdown with a count of stations in the current view (unconfirmed or verified).
  const districtCounts = [...inView.reduce((m, s) => m.set(s.district, (m.get(s.district) ?? 0) + 1), new Map<string, number>())].sort((a, b) => a[0].localeCompare(b[0]));
  const matching = inView.filter(s => (!district || s.district === district) && (!q || s.name.toLowerCase().includes(q)));
  const pages = Math.max(1, Math.ceil(matching.length / STATIONS_PER_PAGE));
  const current = Math.min(page, pages - 1);
  const shown = matching.slice(current * STATIONS_PER_PAGE, (current + 1) * STATIONS_PER_PAGE);
  const pending = (stations ?? []).filter(s => !s.verified).length;
  const resetPage = () => setPage(0);

  async function act(fn: () => Promise<unknown>, ok: string) {
    setMsg(null);
    try { await fn(); setMsg({ ok: true, text: ok }); } catch (e) { setMsg({ ok: false, text: errorMessage(e, t.actionFailed) }); }
  }

  return <section className="space-y-2 pt-4">
    <div><h2 className="text-lg font-semibold">{t.policeStations}</h2><p className="text-sm text-slate-600">{fill(t.stationsReviewIntro, { n: pending })}</p></div>
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      <select aria-label={t.district} value={district} onChange={e => { setDistrict(e.target.value); resetPage(); }} className="min-h-11 w-full min-w-0 rounded border border-slate-300 bg-white px-2 text-sm">
        <option value="">{fill(t.allDistrictsN, { n: inView.length })}</option>
        {districtCounts.map(([d, n]) => <option key={d} value={d}>{d} ({n})</option>)}
      </select>
      <input aria-label={t.searchStation} placeholder={t.searchStation} value={search} onChange={e => { setSearch(e.target.value); resetPage(); }} className="min-h-11 w-full min-w-0 rounded border border-slate-300 bg-white px-2 text-sm" />
      <div className="flex rounded border border-slate-300 bg-white p-0.5 text-sm sm:col-span-2">
        {([false, true] as const).map(v => <button key={String(v)} onClick={() => { setShowVerified(v); resetPage(); }} aria-pressed={showVerified === v} className={`min-h-10 flex-1 rounded ${showVerified === v ? "bg-slate-800 font-medium text-white" : "text-slate-700"}`}>{v ? t.verified : fill(t.unconfirmedN, { n: pending })}</button>)}
      </div>
    </div>
    {msg && <p role="status" className={`rounded px-3 py-2 text-sm ${msg.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>{msg.text}</p>}
    {!stations && <p className="text-sm text-slate-600">{t.loadingStations}</p>}
    <ul className="space-y-1.5">{shown.map(s => <li key={s._id} className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-300 bg-white px-3 py-2">
      <div className="min-w-0"><p className="truncate text-sm font-medium">{s.name}</p><p className="text-xs text-slate-600">{t[`stationType_${s.type}` as TKey] ?? s.type.replaceAll("_", " ")} · {s.district} · {s.subcounty} · <a className="underline" href={`https://www.openstreetmap.org/?mlat=${s.lat}&mlon=${s.lng}#map=17/${s.lat}/${s.lng}`} target="_blank" rel="noreferrer">{t.viewOnMap}</a></p></div>
      <div className="flex gap-2">
        <button onClick={() => void act(() => setVerified({ stationIds: [s._id], verified: !s.verified }), s.verified ? t.stationUnverified : t.stationVerified)} className={`${btn} border-slate-300 bg-white`}>{s.verified ? t.unverify : t.verify}</button>
        <button onClick={() => { if (confirm(fill(t.deleteConfirm, { name: s.name }))) void act(() => remove({ stationId: s._id }), t.stationDeleted); }} className={`${btn} border-red-300 bg-white text-red-800`}>{t.delete}</button>
      </div>
    </li>)}</ul>
    {stations && !shown.length && <p className="text-sm text-slate-600">{showVerified ? t.noVerifiedMatch : t.noUnconfirmedMatch}</p>}
    {matching.length > 0 && <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
      <button disabled={current === 0} onClick={() => setPage(current - 1)} className={`${btn} border-slate-300 bg-white`}>{t.previous}</button>
      <span className="text-slate-600">{fill(t.pageRange, { from: current * STATIONS_PER_PAGE + 1, to: current * STATIONS_PER_PAGE + shown.length, total: matching.length, page: current + 1, pages })}</span>
      <button disabled={current >= pages - 1} onClick={() => setPage(current + 1)} className={`${btn} border-slate-300 bg-white`}>{t.next}</button>
    </div>}
    {shown.length > 0 && <button onClick={() => void act(() => setVerified({ stationIds: shown.map(s => s._id), verified: !showVerified }), fill(showVerified ? t.nStationsUnverified : t.nStationsVerified, { n: shown.length }))} className={`${btn} w-full border-slate-800 bg-slate-800 text-white`}>{fill(showVerified ? t.unverifyAllN : t.verifyAllN, { n: shown.length })}</button>}
  </section>;
}

function UserPanel({ user, users, selfId }: { user: User; users: User[]; selfId: Id<"userProfiles"> }) {
  const isStaff = user.role !== "citizen";
  const record = useQuery(api.superAdmin.officerRecord, isStaff ? { userId: user._id } : "skip");
  const stations = useQuery(api.reports.publicStations, {});
  const setRole = useMutation(api.superAdmin.setUserRole);
  const setActive = useMutation(api.superAdmin.setUserActive);
  const setDetails = useMutation(api.superAdmin.setOfficerDetails);
  const handover = useMutation(api.superAdmin.handoverCases);
  const resetPassword = useAction(api.staffAccounts.resetStaffPassword);
  const { t, locale } = useLang();
  const [issued, setIssued] = useState<{ email: string; password: string } | null>(null);
  const [stationId, setStationId] = useState<string>(user.stationId ?? "");
  const [badge, setBadge] = useState(user.badgeNumber ?? "");
  const [toId, setToId] = useState("");
  const [reason, setReason] = useState("");
  const [remarks, setRemarks] = useState("");
  const [disable, setDisable] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const locked = user.role === "super_admin" || user._id === selfId;
  const receivers = users.filter(u => u._id !== user._id && u.isActive && u.role !== "citizen");

  async function act(fn: () => Promise<unknown>, ok: string) {
    setMsg(null);
    try { await fn(); setMsg({ ok: true, text: ok }); } catch (e) { setMsg({ ok: false, text: errorMessage(e, t.actionFailed) }); }
  }

  return <div className="space-y-4 border-t border-slate-200 bg-slate-50 px-3 py-3 text-sm">
    {msg && <p role="status" className={`rounded px-3 py-2 ${msg.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>{msg.text}</p>}

    <section className="grid gap-2 sm:grid-cols-2">
      <label className="block"><span className="text-xs uppercase tracking-wide text-slate-600">{t.role}</span>
        <select disabled={locked} value={user.role === "super_admin" ? "admin" : user.role} onChange={e => void act(() => setRole({ userId: user._id, role: e.target.value as "citizen" | "officer" | "admin" }), t.roleUpdated)} className="mt-1 min-h-10 w-full rounded border border-slate-300 bg-white px-2">
          <option value="citizen">{t.role_citizen}</option><option value="officer">{t.role_officer}</option><option value="admin">{t.role_admin}</option></select></label>
      <div className="flex items-end">
        <button disabled={locked} onClick={() => void act(() => setActive({ userId: user._id, isActive: !user.isActive }), user.isActive ? t.accountDisabledMsg : t.accountReenabled)} className={`${btn} w-full ${user.isActive ? "border-red-300 text-red-800" : "border-slate-800 bg-slate-800 text-white"}`}>
          <UserX size={15} aria-hidden="true" />{user.isActive ? t.disableAccount : t.reenableAccount}</button>
      </div>
      {user.role !== "citizen" && !locked && <div className="sm:col-span-2">
        <button onClick={() => void act(async () => { const r = await resetPassword({ profileId: user._id }); setIssued(r); }, t.passwordReset)} className={`${btn} border-slate-300 bg-white`}><KeyRound size={15} aria-hidden="true" />{t.resetPassword}</button>
        {issued && <OneTimePassword email={issued.email} password={issued.password} onClose={() => setIssued(null)} />}
      </div>}
      {(user.role === "officer" || user.role === "admin") && <>
        <label className="block"><span className="text-xs uppercase tracking-wide text-slate-600">{t.station}</span>
          <select value={stationId} onChange={e => setStationId(e.target.value)} className="mt-1 min-h-10 w-full rounded border border-slate-300 bg-white px-2"><option value="">{t.noStation}</option><StationOptions stations={stations} /></select></label>
        <label className="block"><span className="text-xs uppercase tracking-wide text-slate-600">{t.badgeNumber}</span>
          <div className="mt-1 flex gap-2"><input value={badge} onChange={e => setBadge(e.target.value)} className="min-h-10 min-w-0 flex-1 rounded border border-slate-300 bg-white px-2" />
            <button onClick={() => void act(() => setDetails({ userId: user._id, stationId: (stationId || undefined) as Id<"stations"> | undefined, badgeNumber: badge || undefined }), t.stationBadgeSaved)} className={`${btn} border-slate-800 bg-slate-800 text-white`}>{t.save}</button></div></label>
      </>}
    </section>

    {isStaff && !record && <p className="text-slate-600">{t.loadingRecord}</p>}
    {record && <>
      <section>
        <h3 className="mb-1 font-semibold">{fill(t.openCasesN, { n: record.openCases.length })}</h3>
        <CaseTable cases={record.openCases} empty={t.noOpenCases} />
      </section>

      {record.openCases.length > 0 || user.isActive ? <section className="rounded border border-slate-400 bg-white p-3">
        <h3 className="flex items-center gap-1.5 font-semibold"><ArrowRightLeft size={15} aria-hidden="true" />{t.handOverCases}</h3>
        <p className="mt-0.5 text-xs text-slate-600">{fill(t.handoverIntro, { n: record.openCases.length })}</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <select aria-label={t.receivingOfficer} value={toId} onChange={e => setToId(e.target.value)} className="min-h-10 rounded border border-slate-300 bg-white px-2"><option value="">{t.receivingOfficer}</option>{receivers.map(r => <option key={r._id} value={r._id}>{r.displayName}{r.badgeNumber ? ` (${r.badgeNumber})` : ""} · {r.station ?? t.noStation}</option>)}</select>
          <select aria-label={t.reason} value={reason} onChange={e => setReason(e.target.value)} className="min-h-10 rounded border border-slate-300 bg-white px-2"><option value="">{t.reasonRequired}</option>{HANDOVER_REASONS.map(x => <option key={x} value={x}>{t[x as TKey] ?? x}</option>)}</select>
          <input value={remarks} onChange={e => setRemarks(e.target.value)} placeholder={t.remarksAuthority} className="min-h-10 rounded border border-slate-300 px-2 sm:col-span-2" />
          {!locked && <label className="flex items-center gap-2 sm:col-span-2"><input type="checkbox" checked={disable} onChange={e => setDisable(e.target.checked)} className="h-4 w-4" />{t.alsoDisable}</label>}
        </div>
        {!confirming
          ? <button disabled={!toId || !reason} onClick={() => setConfirming(true)} className={`${btn} mt-2 border-slate-800 bg-slate-800 text-white`}>{t.handOverDots}</button>
          : <div className="mt-2 rounded border-2 border-slate-800 p-2">
              <p className="font-medium">{fill(disable && !locked ? t.handoverConfirmDisable : t.handoverConfirm, { n: record.openCases.length, from: record.officer.name, to: receivers.find(r => r._id === toId)?.displayName ?? "" })}</p>
              <div className="mt-2 flex gap-2">
                <button onClick={() => void act(async () => { const res = await handover({ fromUserId: user._id, toUserId: toId as Id<"userProfiles">, reason: remarks.trim() ? `${reason}: ${remarks.trim()}` : reason, disableAccount: disable && !locked }); setConfirming(false); setToId(""); setReason(""); setRemarks(""); return res; }, t.handoverRecorded)} className={`${btn} border-slate-800 bg-slate-800 text-white`}>{t.confirmHandover}</button>
                <button onClick={() => setConfirming(false)} className={`${btn} border-slate-300 bg-white`}>{t.cancel}</button>
              </div>
            </div>}
      </section> : null}

      <details className="rounded border border-slate-300 bg-white">
        <summary className="cursor-pointer px-3 py-2 font-semibold">{fill(t.closedCasesN, { n: record.closedCases.length })}</summary>
        <div className="px-3 pb-3"><CaseTable cases={record.closedCases} empty={t.noClosedCases} /></div>
      </details>
      <details className="rounded border border-slate-300 bg-white">
        <summary className="flex cursor-pointer items-center gap-1.5 px-3 py-2 font-semibold"><FileText size={14} aria-hidden="true" />{fill(t.activityN, { n: record.actions.length })}</summary>
        <ol className="divide-y divide-slate-100 font-mono text-xs">{record.actions.length === 0 ? <li className="px-3 py-2 text-slate-500">{t.noActions}</li> : record.actions.map(a => <li key={a._id} className="px-3 py-1.5"><span className="text-slate-500">{fmt(a.createdAt, locale)}</span> — {a.action}{a.entity ? ` — ${a.entity}` : ""}{a.details ? ` — ${a.details}` : ""}</li>)}</ol>
      </details>
    </>}
  </div>;
}

type Case = FunctionReturnType<typeof api.superAdmin.officerRecord>["openCases"][number];
function CaseTable({ cases, empty }: { cases: Case[]; empty: string }) {
  const { formal } = useCategories();
  const { t, locale } = useLang();
  if (!cases.length) return <p className="text-slate-500">{empty}</p>;
  return <div className="overflow-x-auto rounded border border-slate-300 bg-white"><table className="w-full text-xs">
    <thead className="bg-slate-50 text-left uppercase tracking-wide text-slate-600"><tr><th className="px-2 py-1.5">{t.colReference}</th><th className="px-2 py-1.5">{t.colPriority}</th><th className="px-2 py-1.5">{t.colCategory}</th><th className="px-2 py-1.5">{t.colStatus}</th><th className="hidden px-2 py-1.5 sm:table-cell">{t.colLocation}</th><th className="px-2 py-1.5">{t.colReceived}</th></tr></thead>
    <tbody className="divide-y divide-slate-100">{cases.map(c => <tr key={c._id}>
      <td className="px-2 py-1.5 font-mono">{c.ref}</td><td className="px-2 py-1.5">{PRIORITY[c.priority as Priority].short}</td>
      <td className="px-2 py-1.5">{formal(c.category)}</td><td className="px-2 py-1.5">{statusLabel(c.status, t)}</td>
      <td className="hidden px-2 py-1.5 sm:table-cell">{c.place || "—"}</td><td className="px-2 py-1.5 whitespace-nowrap">{fmt(c.createdAt, locale)}</td></tr>)}</tbody>
  </table></div>;
}

function OneTimePassword({ email, password, onClose }: { email: string; password: string; onClose: () => void }) {
  const { t } = useLang();
  return <div role="status" className="mt-2 rounded border-2 border-amber-400 bg-amber-50 p-3 text-sm">
    <p className="font-semibold">{t.oneTimeTitle}</p>
    <p className="mt-1">{t.emailLabel} <span className="font-mono">{email}</span></p>
    <p>{t.passwordLabel} <span className="font-mono text-base tracking-wider">{password}</span></p>
    <p className="mt-1 text-xs text-slate-700">{t.oneTimeHint}</p>
    <div className="mt-2 flex gap-2">
      <button onClick={() => void navigator.clipboard?.writeText(`Email: ${email}
One-time password: ${password}
Sign in: ${window.location.origin}/police/login`)} className={`${btn} border-slate-300 bg-white`}>{t.copy}</button>
      <button onClick={onClose} className={`${btn} border-slate-300 bg-white`}>{t.done}</button>
    </div>
  </div>;
}

/** Police and admin accounts are created here only; the public sign-up page makes citizen accounts. */
function AddStaff() {
  const create = useAction(api.staffAccounts.createStaffAccount);
  const { t } = useLang();
  const stations = useQuery(api.reports.publicStations, {});
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ displayName: "", email: "", role: "officer" as "officer" | "admin", badgeNumber: "", stationId: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [issued, setIssued] = useState<{ email: string; password: string } | null>(null);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm(f => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const r = await create({ displayName: form.displayName, email: form.email, role: form.role, badgeNumber: form.badgeNumber || undefined, stationId: (form.stationId || undefined) as Id<"stations"> | undefined });
      setIssued(r);
      setForm({ displayName: "", email: "", role: "officer", badgeNumber: "", stationId: "" });
    } catch (err) {
      setError(errorMessage(err, t.createAccountFailed));
    } finally { setBusy(false); }
  }

  const field = "min-h-11 w-full min-w-0 rounded border border-slate-300 bg-white px-2 text-sm";
  return <section className="rounded border border-slate-300 bg-white">
    <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-2 px-3 py-2.5 text-left font-semibold"><UserPlus size={16} aria-hidden="true" />{t.addStaff}</button>
    {issued && <div className="px-3 pb-3"><OneTimePassword email={issued.email} password={issued.password} onClose={() => setIssued(null)} /></div>}
    {open && <form onSubmit={submit} className="grid grid-cols-1 gap-2 border-t border-slate-200 p-3 sm:grid-cols-2">
      <input required minLength={2} placeholder={t.fullName} aria-label={t.fullName} value={form.displayName} onChange={set("displayName")} className={field} />
      <input required type="email" placeholder={t.emailSignIn} aria-label={t.email} value={form.email} onChange={set("email")} className={field} />
      <select aria-label={t.role} value={form.role} onChange={set("role")} className={field}><option value="officer">{t.role_officer}</option><option value="admin">{t.role_admin}</option></select>
      <input placeholder={t.badgePh} aria-label={t.badgeNumber} value={form.badgeNumber} onChange={set("badgeNumber")} className={field} />
      <select aria-label={t.station} value={form.stationId} onChange={set("stationId")} className={`${field} sm:col-span-2`}><option value="">{t.stationOptional}</option><StationOptions stations={stations} /></select>
      {error && <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-800 sm:col-span-2">{error}</p>}
      <button disabled={busy} className={`${btn} border-slate-800 bg-slate-800 text-white sm:col-span-2`}>{busy ? t.creating : t.createAccount}</button>
    </form>}
  </section>;
}

// Emoji that show on Android 9 and newer (Emoji 11 or older), offered as quick picks.
const EMOJI_PICKS = ["🗑️", "🚯", "🌳", "🌲", "🔥", "💧", "🌊", "☠️", "🏭", "💨", "⛏️", "🚜", "🚛", "🏗️", "🚧", "🐟", "🐊", "🐘", "🦏", "🐒", "🦁", "🦜", "🏹", "📢", "🛍️", "🧪", "🐄", "🐐", "🌾", "🏠", "🚗", "💰", "💊", "🔪", "⚠️", "❔"];
type Draft = { key?: string; label: string; emoji: string; group: CategoryDef["group"]; priority: Priority; main: boolean; active: boolean };
const EMPTY: Draft = { label: "", emoji: "", group: "environment", priority: "p3", main: true, active: true };

/** Incident types citizens pick from on "What happened?". Built-in ones can be renamed, re-pictured, moved or hidden. */
function Categories() {
  const cats = useCategories();
  const save = useMutation(api.categories.save);
  const reset = useMutation(api.categories.resetBuiltin);
  const { t } = useLang();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const field = "min-h-11 w-full min-w-0 rounded border border-slate-300 bg-white px-2 text-sm";

  async function run(fn: () => Promise<unknown>, done: string) {
    setBusy(true); setMsg(null);
    try { await fn(); setMsg({ ok: true, text: done }); setDraft(null); }
    catch (e) { setMsg({ ok: false, text: errorMessage(e, t.categorySaveFailed) }); }
    finally { setBusy(false); }
  }
  const asArgs = (c: CategoryDef) => ({ key: c.key, label: c.label, emoji: c.emoji, group: c.group, priority: c.priority, main: c.main, active: c.active, order: c.order });
  // Swap places with the neighbour in the same list.
  function move(list: CategoryDef[], i: number, by: -1 | 1) {
    const a = list[i], b = list[i + by];
    if (!a || !b) return;
    void run(async () => { await save({ ...asArgs(a), order: b.order }); await save({ ...asArgs(b), order: a.order === b.order ? a.order + by : a.order }); }, fill(t.movedX, { name: cats.name(a) }));
  }

  const section = (title: string, list: CategoryDef[]) => <div>
    <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</h3>
    <ul className="divide-y divide-slate-100 rounded border border-slate-300 bg-white">{list.map((c, i) => <li key={c.key} className={`flex items-center gap-2 px-2 py-1.5 ${c.active ? "" : "opacity-50"}`}>
      <span className="flex w-12 shrink-0 justify-center"><CategoryIcon cat={c} size="sm" /></span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{cats.name(c)}{cats.name(c) !== c.label && <span className="font-normal text-slate-500"> ({c.label})</span>}{!c.active && <span className="text-xs text-slate-500">{t.hiddenTag}</span>}</p>
        <p className="truncate text-xs text-slate-500">{t[`group_${c.group}`]} · {PRIORITY[c.priority].short}{c.builtin ? "" : t.addedTag}</p>
      </div>
      <button disabled={busy || i === 0} onClick={() => move(list, i, -1)} aria-label={fill(t.moveUp, { name: cats.name(c) })} className="flex h-9 w-9 items-center justify-center rounded border border-slate-300 disabled:opacity-30"><ArrowUp size={14} /></button>
      <button disabled={busy || i === list.length - 1} onClick={() => move(list, i, 1)} aria-label={fill(t.moveDown, { name: cats.name(c) })} className="flex h-9 w-9 items-center justify-center rounded border border-slate-300 disabled:opacity-30"><ArrowDown size={14} /></button>
      <button onClick={() => { setMsg(null); setDraft({ key: c.key, label: c.label, emoji: c.emoji, group: c.group, priority: c.priority, main: c.main, active: c.active }); }} className={`${btn} border-slate-300 bg-white`}>{t.edit}</button>
    </li>)}</ul>
  </div>;

  const editing = draft?.key ? cats.byKey.get(draft.key) : undefined;
  return <section className="space-y-3 pt-6">
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div><h2 className="flex items-center gap-2 text-lg font-semibold"><Tags size={18} aria-hidden="true" />{t.incidentCategories}</h2>
        <p className="text-sm text-slate-600">{t.categoriesIntro}</p></div>
      <button onClick={() => { setMsg(null); setDraft({ ...EMPTY }); }} className={`${btn} border-slate-800 bg-slate-800 text-white`}><Plus size={15} aria-hidden="true" />{t.addCategory}</button>
    </div>
    {msg && <p role={msg.ok ? "status" : "alert"} className={`rounded px-3 py-2 text-sm ${msg.ok ? "bg-emerald-50 text-emerald-900" : "bg-red-50 text-red-800"}`}>{msg.text}</p>}

    {draft && <form onSubmit={e => { e.preventDefault(); void run(() => save({ key: draft.key, label: draft.label, emoji: draft.emoji, group: draft.group, priority: draft.priority, main: draft.main, active: draft.active }), draft.key ? t.categoryUpdated : t.categoryAdded); }}
      className="space-y-2 rounded border-2 border-slate-400 bg-white p-3">
      <p className="font-semibold">{draft.key ? fill(t.editX, { name: editing?.label ?? draft.label }) : t.newCategory}</p>
      <div className="flex items-center gap-3">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-slate-300 bg-slate-50">{draft.emoji ? <CategoryIcon cat={{ key: draft.key ?? "", emoji: draft.emoji }} size="lg" /> : <span className="text-xs text-slate-400">{t.picture}</span>}</span>
        <div className="grid flex-1 gap-2 sm:grid-cols-2">
          <input required minLength={2} maxLength={40} placeholder={t.categoryNamePh} aria-label={t.name} value={draft.label} onChange={e => setDraft({ ...draft, label: e.target.value })} className={field} />
          <input required maxLength={24} placeholder={t.emojiPh} aria-label="Emoji" value={draft.emoji} onChange={e => setDraft({ ...draft, emoji: e.target.value })} className={`${field} text-xl`} />
        </div>
      </div>
      <div className="flex flex-wrap gap-1" aria-label={t.quickEmoji}>{EMOJI_PICKS.map(e => <button type="button" key={e} onClick={() => setDraft({ ...draft, emoji: (draft.emoji.length < 8 ? draft.emoji : "") + e })} className="h-10 w-10 rounded border border-slate-200 text-xl hover:bg-slate-100">{e}</button>)}
        <button type="button" onClick={() => setDraft({ ...draft, emoji: "" })} className="h-10 rounded border border-slate-200 px-2 text-xs">{t.clear}</button></div>
      <p className="text-xs text-slate-500">{t.emojiHint} {t.categoryNameNote}</p>
      <div className="grid gap-2 sm:grid-cols-3">
        <select aria-label={t.group} value={draft.group} onChange={e => setDraft({ ...draft, group: e.target.value as Draft["group"] })} className={field}><option value="environment">{t.environmentalCrime}</option><option value="general">{t.group_general}</option></select>
        <select aria-label={t.startingPriority} value={draft.priority} onChange={e => setDraft({ ...draft, priority: e.target.value as Priority })} className={field}>{(Object.keys(PRIORITY) as Priority[]).map(p => <option key={p} value={p}>{priorityLabel(p, t)}</option>)}</select>
        <select aria-label={t.placement} value={draft.main ? "main" : "more"} onChange={e => setDraft({ ...draft, main: e.target.value === "main" })} className={field}><option value="main">{t.shownFirst}</option><option value="more">{t.underSeeMore}</option></select>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.active} disabled={draft.key === "other"} onChange={e => setDraft({ ...draft, active: e.target.checked })} className="h-5 w-5" />{t.visibleToCitizens}{draft.key === "other" && t.otherAlwaysVisible}</label>
      <div className="flex flex-wrap gap-2">
        <button disabled={busy} className={`${btn} border-slate-800 bg-slate-800 text-white`}>{busy ? t.saving : t.save}</button>
        <button type="button" onClick={() => setDraft(null)} className={`${btn} border-slate-300 bg-white`}>{t.cancel}</button>
        {editing?.builtin && <button type="button" disabled={busy} onClick={() => void run(() => reset({ key: editing.key }), t.categoryReset)} className={`${btn} border-slate-300 bg-white`}>{t.resetToOriginal}</button>}
      </div>
    </form>}

    {section(t.shownFirst, cats.all.filter(c => c.main))}
    {section(t.underSeeMore, cats.all.filter(c => !c.main))}
  </section>;
}
