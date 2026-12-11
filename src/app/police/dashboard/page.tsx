"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { AlertTriangle } from "lucide-react";
import { api } from "@/convex/_generated/api";
import PoliceShell from "@/components/PoliceShell";
import { useCategories } from "@/lib/categories";
import { elapsed } from "@/lib/police";
import { fill, useLang, type Dict } from "@/lib/i18n";

export default function DashboardPage() {
  return <PoliceShell active="dashboard">{() => <Dashboard />}</PoliceShell>;
}

const fmtMin = (m: number | null, t: Dict) => (m === null ? "—" : elapsed(m * 60_000, t));
const fmtHrs = (h: number | null, t: Dict) => (h === null ? "—" : elapsed(h * 3_600_000, t));

function Dashboard() {
  const { formal } = useCategories();
  const { t: tr } = useLang();
  const [district, setDistrict] = useState("");
  const [days, setDays] = useState(30);
  const data = useQuery(api.dashboard.summary, { district: district || undefined, days });

  if (data === undefined) return <p className="p-6 text-sm text-slate-600">{tr.loadingStats}</p>;
  const t = data.totals;
  const tiles: { label: string; value: string | number; alert?: boolean }[] = [
    { label: tr.tileReceived, value: t.received },
    { label: tr.tileOpen, value: t.open },
    { label: tr.tileOverdue, value: t.overdue, alert: t.overdue > 0 },
    { label: tr.tileP1Open, value: t.p1Open, alert: t.p1Open > 0 },
    { label: tr.tileMedianResponse, value: fmtMin(t.medianResponseMin, tr) },
    { label: tr.tileMedianClose, value: fmtHrs(t.medianResolveHrs, tr) },
    { label: tr.tileClosed, value: t.closed },
    { label: tr.tileRejected, value: t.rejected },
  ];
  const sel = "min-h-10 rounded border border-slate-300 bg-white px-2 text-sm";

  return <main className="mx-auto max-w-6xl space-y-5 px-4 py-4">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-xl font-semibold">{tr.opsDashboard}</h1><p className="text-sm text-slate-600">{fill(tr.dashScope, { scope: data.scope, n: data.days })}</p></div>
      <div className="flex gap-2">
        {data.districts.length > 0 && <select aria-label={tr.district} value={district} onChange={e => setDistrict(e.target.value)} className={sel}><option value="">{tr.allDistricts}</option>{data.districts.map(d => <option key={d}>{d}</option>)}</select>}
        <select aria-label={tr.period} value={days} onChange={e => setDays(Number(e.target.value))} className={sel}><option value={7}>{tr.last7}</option><option value={30}>{tr.last30}</option><option value={90}>{tr.last90}</option><option value={365}>{tr.last365}</option></select>
      </div>
    </div>
    {data.capped && <p className="rounded bg-amber-50 px-3 py-2 text-sm text-amber-900">{tr.capped}</p>}

    <section aria-label={tr.summary} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {tiles.map(x => <div key={x.label} className={`rounded border bg-white p-3 ${x.alert ? "border-red-300" : "border-slate-300"}`}>
        <p className="flex items-center gap-1 text-xs uppercase tracking-wide text-slate-600">{x.alert && <AlertTriangle size={13} className="text-red-700" aria-label={tr.needsAttention} />}{x.label}</p>
        <p className={`mt-1 text-2xl font-semibold tabular-nums ${x.alert ? "text-red-800" : "text-slate-900"}`}>{x.value}</p>
      </div>)}
    </section>

    <Panel title={tr.byStation}>
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-600"><tr><th className="px-3 py-2">{tr.station}</th><th className="px-3 py-2 text-right">{tr.colOpen}</th><th className="px-3 py-2 text-right">{tr.colOverdue}</th><th className="px-3 py-2 text-right">{tr.colClosed}</th><th className="hidden px-3 py-2 text-right sm:table-cell">{tr.colTotal}</th><th className="px-3 py-2 text-right">{tr.colMedianResponse}</th></tr></thead>
        <tbody className="divide-y divide-slate-100">{data.stations.length === 0 ? <tr><td colSpan={6} className="px-3 py-4 text-center text-slate-500">{tr.noIncidentsPeriod}</td></tr> : data.stations.map(s => <tr key={s.name}>
          <td className="px-3 py-2">{s.name}</td><td className="px-3 py-2 text-right tabular-nums">{s.open}</td>
          <td className={`px-3 py-2 text-right tabular-nums ${s.overdue ? "font-semibold text-red-800" : ""}`}>{s.overdue}</td>
          <td className="px-3 py-2 text-right tabular-nums">{s.closed}</td><td className="hidden px-3 py-2 text-right tabular-nums sm:table-cell">{s.total}</td>
          <td className="px-3 py-2 text-right tabular-nums">{fmtMin(s.medianResponseMin, tr)}</td></tr>)}</tbody>
      </table>
    </Panel>

    <div className="grid gap-5 md:grid-cols-2">
      <Panel title={tr.byCategory}><BarTable rows={data.categories.map(c => ({ label: formal(c.category), count: c.count }))} /></Panel>
      <Panel title={tr.hotspots}><BarTable rows={data.hotspots.map(h => ({ label: h.place, count: h.count }))} /></Panel>
    </div>
    <p className="text-xs text-slate-500">{tr.overdueNote}</p>
  </main>;
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="overflow-hidden rounded border border-slate-300 bg-white"><h2 className="border-b border-slate-200 px-3 py-2 text-sm font-semibold">{title}</h2><div className="overflow-x-auto">{children}</div></section>;
}

/** Table with an inline single-hue bar per row; the number is always shown as text. */
function BarTable({ rows }: { rows: { label: string; count: number }[] }) {
  const { t } = useLang();
  const max = Math.max(1, ...rows.map(r => r.count));
  if (!rows.length) return <p className="px-3 py-4 text-center text-sm text-slate-500">{t.noIncidentsPeriod}</p>;
  return <table className="w-full text-sm"><tbody className="divide-y divide-slate-100">{rows.map(r => <tr key={r.label} title={`${r.label}: ${r.count}`}>
    <td className="w-2/5 px-3 py-2">{r.label}</td>
    <td className="px-3 py-2"><div className="h-3 rounded-r bg-[#1e3a5f]" style={{ width: `${(r.count / max) * 100}%`, minWidth: 4 }} /></td>
    <td className="w-12 px-3 py-2 text-right tabular-nums">{r.count}</td></tr>)}</tbody></table>;
}
