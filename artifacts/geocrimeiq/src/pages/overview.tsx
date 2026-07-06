import React, { useState, useCallback } from "react";
import {
  useGetProvinceOverview,
  useGetWeeklyTrend,
  useGetCrimesByDistrict,
  useGetPatrolRecommendations,
} from "@workspace/api-client-react";
import {
  Treemap, LineChart, Line, BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, Cell, CartesianGrid, Legend
} from "recharts";
import { Download, Radio } from "lucide-react";
import { useAlertFeed, type Alert } from "@/hooks/use-alert-feed";
import { useToast } from "@/hooks/use-toast";

const DISTRICT_COLORS: Record<string, string> = {
  "Mbare":          "#c2410c",
  "Harare CBD":     "#ea580c",
  "Chitungwiza":    "#d97706",
  "Highfield":      "#ca8a04",
  "Glen Norah":     "#b45309",
  "Budiriro":       "#92400e",
  "Kuwadzana":      "#0e7490",
  "Warren Park":    "#0f766e",
  "Mabvuku":        "#155e75",
  "Rugare":         "#1e3a5f",
  "Avondale":       "#1e3a4a",
  "Msasa":          "#164e63",
  "Newlands":       "#0c4a6e",
  "Mount Pleasant": "#0a3a5c",
  "Borrowdale":     "#0a2a4a",
};

const MODEL_BARS = [
  { model: "KDE", f1: 47, color: "#475569" },
  { model: "Random Forest", f1: 71, color: "#06b6d4" },
  { model: "K-Means", f1: 60, color: "#06b6d4" },
  { model: "Neural Net", f1: 74, color: "#06b6d4" },
  { model: "LSTM", f1: 78, color: "#22d3ee" },
];

function KpiCard({ label, value, sub, change }: { label: string; value: string; sub?: string; change?: string }) {
  const isPos = change && !change.startsWith("-");
  return (
    <div className="cmd-card p-5 flex flex-col gap-2 min-w-0">
      <span className="section-label">{label}</span>
      <span className="text-3xl font-bold tracking-tight" style={{ color: "#e2e8f0" }}>{value}</span>
      {sub && <span className="text-xs" style={{ color: "hsl(210 25% 55%)" }}>{sub}</span>}
      {change && (
        <span className="text-xs font-semibold" style={{ color: isPos ? "hsl(142 71% 55%)" : "hsl(0 84% 60%)" }}>
          {isPos ? "+" : ""}{change}
        </span>
      )}
    </div>
  );
}

const CustomTreemapContent = (props: any) => {
  const { x, y, width, height, name } = props;
  const color = DISTRICT_COLORS[name] ?? "#1e3a5f";
  if (width < 20 || height < 20) return null;
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill={color} stroke="hsl(222 47% 5%)" strokeWidth={2} />
      {width > 50 && height > 30 && (
        <text x={x + width / 2} y={y + height / 2} textAnchor="middle" dominantBaseline="middle"
          fill="rgba(255,255,255,0.85)" fontSize={Math.min(11, width / 7)} fontWeight={500}>
          {name}
        </text>
      )}
    </g>
  );
};

export default function OverviewPage() {
  const { toast } = useToast();
  const [recentAlerts, setRecentAlerts] = useState<Alert[]>([]);

  const { data: overview } = useGetProvinceOverview();
  const { data: weekly } = useGetWeeklyTrend();
  const { data: districts } = useGetCrimesByDistrict();
  const { data: patrols } = useGetPatrolRecommendations();

  const treemapData = (districts ?? []).map((d) => ({ name: d.district, size: d.count }));

  const handleNewAlerts = useCallback((alerts: Alert[]) => {
    setRecentAlerts((prev) => [...alerts, ...prev].slice(0, 8));
    for (const a of alerts.slice(0, 3)) {
      toast({
        title: `CRITICAL · ${a.district}`,
        description: `${a.crimeType.replace(/_/g, " ")} incident detected`,
        duration: 7000,
      });
    }
  }, [toast]);

  useAlertFeed(handleNewAlerts);

  return (
    <div className="flex-1 overflow-auto grid-bg" style={{ background: "hsl(222 47% 5%)" }}>
      {/* Header */}
      <div className="px-6 pt-5 pb-4 flex items-start justify-between" style={{ borderBottom: "1px solid hsl(188 100% 42% / 0.1)" }}>
        <div>
          <p className="section-label mb-1">COMMAND CENTRE · 24-HOUR HORIZON</p>
          <h1 className="text-xl font-bold tracking-tight">Provincial Overview</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="badge-nominal">ALL SYSTEMS NOMINAL</span>
          <button className="btn-teal">
            <Download className="w-3.5 h-3.5" /> Daily briefing
          </button>
        </div>
      </div>

      {/* Live alert ticker */}
      {recentAlerts.length > 0 && (
        <div
          className="px-6 py-2 flex items-center gap-3"
          style={{ background: "hsl(0 84% 45% / 0.08)", borderBottom: "1px solid hsl(0 84% 45% / 0.2)" }}
        >
          <div className="flex items-center gap-1.5 shrink-0">
            <Radio className="w-3 h-3" style={{ color: "hsl(0 84% 60%)" }} />
            <span style={{ fontSize: "0.65rem", color: "hsl(0 84% 60%)", letterSpacing: "0.1em", fontWeight: 600 }}>LIVE ALERTS</span>
          </div>
          <div className="flex items-center gap-4 overflow-hidden">
            {recentAlerts.map((a) => (
              <span key={a.id} className="shrink-0 flex items-center gap-1.5" style={{ fontSize: "0.72rem", color: "#e2e8f0" }}>
                <span className="badge-critical" style={{ fontSize: "0.6rem" }}>CRITICAL</span>
                {a.district} · {a.crimeType.replace(/_/g, " ")}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="p-6 space-y-5">
        {/* KPI Row */}
        <div className="grid grid-cols-4 gap-4">
          <KpiCard
            label="INCIDENTS · 24H"
            value={String(overview?.incidents24h ?? "—")}
            change={overview ? `${overview.incidents24hChange > 0 ? "+" : ""}${overview.incidents24hChange}%` : undefined}
          />
          <KpiCard
            label="HIGH-RISK DISTRICTS"
            value={overview ? `${overview.highRiskDistricts} of ${overview.totalDistricts}` : "—"}
          />
          <KpiCard
            label="ACTIVE ML MODELS"
            value={String(overview?.activeMlModels ?? "—")}
            sub={overview ? `${overview.leadModel} lead` : undefined}
          />
          <KpiCard
            label="BEST F1 VS KDE"
            value={overview ? `${Math.round(overview.bestF1 * 100)}%` : "—"}
            change={overview ? `+${overview.bestF1Change} pts` : undefined}
          />
        </div>

        {/* Middle row: Treemap + Model perf */}
        <div className="grid grid-cols-5 gap-4">
          <div className="cmd-card col-span-3 p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="section-label">Predicted risk surface</p>
                <p className="text-xs" style={{ color: "hsl(210 25% 55%)" }}>LSTM v2.6 · NEXT 24 HOURS</p>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-sm" style={{ background: "hsl(142 71% 45% / 0.1)", border: "1px solid hsl(142 71% 45% / 0.3)" }}>
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: "hsl(142 71% 45%)" }} />
                <span style={{ fontSize: "0.65rem", color: "hsl(142 71% 55%)", letterSpacing: "0.08em" }}>LIVE · HARARE METRO</span>
              </div>
            </div>
            <div style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <Treemap data={treemapData} dataKey="size" content={<CustomTreemapContent />} />
              </ResponsiveContainer>
            </div>
          </div>

          <div className="cmd-card col-span-2 p-4">
            <div className="mb-3">
              <p className="section-label">Model performance</p>
              <p className="text-xs" style={{ color: "hsl(210 25% 55%)" }}>F1 SCORE VS KDE BASELINE</p>
            </div>
            <div style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={MODEL_BARS} margin={{ top: 5, right: 5, left: -20, bottom: 20 }}>
                  <CartesianGrid vertical={false} stroke="hsl(188 100% 42% / 0.08)" />
                  <XAxis dataKey="model" tick={{ fill: "hsl(210 25% 55%)", fontSize: 10 }} axisLine={false} tickLine={false} angle={-25} textAnchor="end" />
                  <YAxis tick={{ fill: "hsl(210 25% 55%)", fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                  <Tooltip contentStyle={{ background: "hsl(222 40% 8%)", border: "1px solid hsl(188 100% 42% / 0.2)", borderRadius: 2, color: "#e2e8f0", fontSize: 12 }} cursor={{ fill: "hsl(188 100% 42% / 0.05)" }} />
                  <Bar dataKey="f1" radius={[1, 1, 0, 0]}>
                    {MODEL_BARS.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Bottom row: Weekly trend + Patrols */}
        <div className="grid grid-cols-5 gap-4">
          <div className="cmd-card col-span-3 p-4">
            <div className="mb-3">
              <p className="section-label">Weekly incident trend</p>
              <p className="text-xs" style={{ color: "hsl(210 25% 55%)" }}>ROLLING 7 DAYS</p>
            </div>
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weekly ?? []} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                  <CartesianGrid vertical={false} stroke="hsl(188 100% 42% / 0.08)" />
                  <XAxis dataKey="day" tick={{ fill: "hsl(210 25% 55%)", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "hsl(210 25% 55%)", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "hsl(222 40% 8%)", border: "1px solid hsl(188 100% 42% / 0.2)", borderRadius: 2, color: "#e2e8f0", fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 10, color: "hsl(210 25% 55%)" }} />
                  <Line type="monotone" dataKey="violent" stroke="#ef4444" strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="property" stroke="#06b6d4" strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="vehicle" stroke="#f59e0b" strokeWidth={1.5} dot={false} />
                  <Line type="monotone" dataKey="order" stroke="#a78bfa" strokeWidth={1.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="cmd-card col-span-2 p-4 flex flex-col">
            <div className="mb-3">
              <p className="section-label">Top patrol recommendations</p>
              <p className="text-xs" style={{ color: "hsl(210 25% 55%)" }}>HUMAN-IN-THE-LOOP</p>
            </div>
            <div className="flex-1 space-y-3 overflow-auto">
              {(patrols ?? []).slice(0, 3).map((p) => (
                <div key={p.id} className="pb-3" style={{ borderBottom: "1px solid hsl(188 100% 42% / 0.08)" }}>
                  <div className="flex items-center justify-between mb-1">
                    <span className={p.priority === "critical" ? "badge-critical" : p.priority === "high" ? "badge-high" : "badge-medium"}>
                      {p.priority}
                    </span>
                    <span style={{ fontSize: "0.65rem", color: "hsl(210 25% 55%)" }}>{p.timeSlot}</span>
                  </div>
                  <div className="text-sm font-semibold mt-1">{p.district}</div>
                  <div className="text-xs mt-0.5 line-clamp-2" style={{ color: "hsl(210 25% 55%)" }}>{p.reasoning}</div>
                  <div className="text-xs mt-1" style={{ color: "hsl(188 100% 52%)" }}>{p.assignedUnits} units · {p.coverageRadius}m radius</div>
                </div>
              ))}
            </div>
            <a href="/patrols" style={{ fontSize: "0.75rem", color: "hsl(188 100% 52%)", marginTop: "8px", display: "block" }}>All recommendations →</a>
          </div>
        </div>
      </div>
    </div>
  );
}
