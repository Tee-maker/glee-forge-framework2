import React, { useState } from "react";
import {
  useGetModelMetrics,
  useGetModelRegistry,
  useGetCrimesByDistrict,
} from "@workspace/api-client-react";
import {
  Treemap, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend
} from "recharts";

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

const BENCHMARK_DATA = [
  { model: "KDE",           precision: 44, f1: 47, recall: 51 },
  { model: "Random Forest", precision: 74, f1: 71, recall: 68 },
  { model: "K-Means",       precision: 63, f1: 60, recall: 57 },
  { model: "Neural Network",precision: 76, f1: 74, recall: 72 },
  { model: "LSTM",          precision: 81, f1: 78, recall: 76 },
];

const CustomTreemapContent = (props: any) => {
  const { x, y, width, height, name } = props;
  const color = DISTRICT_COLORS[name] ?? "#1e3a5f";
  if (width < 20 || height < 20) return null;
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill={color} stroke="hsl(222 47% 5%)" strokeWidth={2} />
      {width > 50 && height > 28 && (
        <text x={x + width / 2} y={y + height / 2} textAnchor="middle" dominantBaseline="middle"
          fill="rgba(255,255,255,0.85)" fontSize={Math.min(11, width / 7)} fontWeight={500}>
          {name}
        </text>
      )}
    </g>
  );
};

const LEGEND_DOTS = [
  { label: "PROPERTY", color: "#06b6d4" },
  { label: "VIOLENT", color: "#ef4444" },
  { label: "VEHICLE", color: "#f59e0b" },
  { label: "PUBLIC-ORDER", color: "#a78bfa" },
];

export default function PredictionsPage() {
  const [timeFilter, setTimeFilter] = useState<"24h" | "7d" | "30d">("24h");
  const { data: metrics } = useGetModelMetrics();
  const { data: registry } = useGetModelRegistry();
  const { data: districts } = useGetCrimesByDistrict();

  const treemapData = (districts ?? []).map((d) => ({ name: d.district, size: d.count }));

  const radarData = metrics
    ? [
        { metric: "Precision", lstm: Math.round(metrics.precision * 100), kde: 44 },
        { metric: "Recall",    lstm: Math.round(metrics.recall * 100),    kde: 51 },
        { metric: "F1",        lstm: Math.round(metrics.f1Score * 100),   kde: 47 },
        { metric: "PAI",       lstm: Math.round(metrics.pai * 20),        kde: 38 },
        { metric: "Stability", lstm: 88,                                   kde: 90 },
      ]
    : [];

  return (
    <div className="flex-1 overflow-auto grid-bg" style={{ background: "hsl(222 47% 5%)" }}>
      {/* Header */}
      <div className="px-6 pt-5 pb-4 flex items-start justify-between" style={{ borderBottom: "1px solid hsl(188 100% 42% / 0.1)" }}>
        <div>
          <p className="section-label mb-1">ROLLING TEMPORAL CROSS-VALIDATION</p>
          <h1 className="text-xl font-bold tracking-tight">Predictive Forecasts</h1>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-sm" style={{ background: "hsl(222 40% 10%)", border: "1px solid hsl(188 100% 42% / 0.15)" }}>
          {(["24h", "7d", "30d"] as const).map((t) => (
            <button key={t} onClick={() => setTimeFilter(t)}
              className="px-3 py-1 rounded-sm text-xs font-medium transition-colors"
              style={{ background: timeFilter === t ? "hsl(188 100% 42%)" : "transparent", color: timeFilter === t ? "hsl(222 47% 5%)" : "hsl(210 25% 55%)" }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* Top: Risk surface + Radar */}
        <div className="grid grid-cols-5 gap-4">
          <div className="cmd-card col-span-3 p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="section-label">Risk surface · {timeFilter}</p>
                <p className="text-xs" style={{ color: "hsl(210 25% 55%)" }}>LSTM v2.6 · HUMAN-IN-THE-LOOP</p>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-sm" style={{ background: "hsl(142 71% 45% / 0.1)", border: "1px solid hsl(142 71% 45% / 0.3)" }}>
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: "hsl(142 71% 45%)" }} />
                <span style={{ fontSize: "0.65rem", color: "hsl(142 71% 55%)", letterSpacing: "0.08em" }}>LIVE · HARARE METRO</span>
              </div>
            </div>
            <div style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <Treemap data={treemapData} dataKey="size" content={<CustomTreemapContent />} />
              </ResponsiveContainer>
            </div>
            <div className="flex items-center gap-4 mt-3">
              {LEGEND_DOTS.map((d) => (
                <div key={d.label} className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                  <span style={{ fontSize: "0.65rem", color: "hsl(210 25% 55%)", letterSpacing: "0.06em" }}>{d.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="cmd-card col-span-2 p-4">
            <div className="mb-3">
              <p className="section-label">Model comparison</p>
              <p className="text-xs" style={{ color: "hsl(210 25% 55%)" }}>PRECISION / RECALL / F1</p>
            </div>
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="hsl(188 100% 42% / 0.15)" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: "hsl(210 25% 55%)", fontSize: 10 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: "hsl(210 25% 40%)", fontSize: 8 }} />
                  <Radar name="LSTM" dataKey="lstm" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.25} />
                  <Radar name="KDE" dataKey="kde" stroke="#ef4444" fill="#ef4444" fillOpacity={0.1} strokeDasharray="4 2" />
                  <Legend wrapperStyle={{ fontSize: 10, color: "hsl(210 25% 55%)" }} />
                  <Tooltip contentStyle={{ background: "hsl(222 40% 8%)", border: "1px solid hsl(188 100% 42% / 0.2)", borderRadius: 2, color: "#e2e8f0", fontSize: 12 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Bottom: Benchmark + Model Registry */}
        <div className="grid grid-cols-5 gap-4">
          <div className="cmd-card col-span-3 p-4">
            <div className="mb-3">
              <p className="section-label">Benchmark against KDE</p>
              <p className="text-xs" style={{ color: "hsl(210 25% 55%)" }}>HIGHER IS BETTER</p>
            </div>
            <div style={{ height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={BENCHMARK_DATA} margin={{ top: 5, right: 5, left: -20, bottom: 20 }}>
                  <CartesianGrid vertical={false} stroke="hsl(188 100% 42% / 0.08)" />
                  <XAxis dataKey="model" tick={{ fill: "hsl(210 25% 55%)", fontSize: 9 }} axisLine={false} tickLine={false} angle={-15} textAnchor="end" />
                  <YAxis tick={{ fill: "hsl(210 25% 55%)", fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                  <Tooltip contentStyle={{ background: "hsl(222 40% 8%)", border: "1px solid hsl(188 100% 42% / 0.2)", borderRadius: 2, color: "#e2e8f0", fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 10, color: "hsl(210 25% 55%)" }} />
                  <Bar dataKey="precision" name="Precision" fill="#f59e0b" radius={[1, 1, 0, 0]} />
                  <Bar dataKey="f1" name="F1" fill="#06b6d4" radius={[1, 1, 0, 0]} />
                  <Bar dataKey="recall" name="Recall" fill="#ef4444" radius={[1, 1, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="cmd-card col-span-2 p-4">
            <div className="mb-3">
              <p className="section-label">Model registry</p>
              <p className="text-xs" style={{ color: "hsl(210 25% 55%)" }}>VERSIONED ARTEFACTS</p>
            </div>
            <table className="w-full cmd-table">
              <thead>
                <tr>
                  <th className="text-left">MODEL</th>
                  <th className="text-left">VER</th>
                  <th className="text-right">F1</th>
                  <th className="text-right">PAI</th>
                  <th className="text-right">STATUS</th>
                </tr>
              </thead>
              <tbody>
                {(registry ?? []).map((m) => (
                  <tr key={m.name}>
                    <td style={{ color: "#e2e8f0", fontSize: "0.8rem" }}>{m.name}</td>
                    <td style={{ color: "hsl(210 25% 55%)", fontSize: "0.75rem", fontFamily: "monospace" }}>{m.version}</td>
                    <td style={{ textAlign: "right", color: "#e2e8f0", fontSize: "0.8rem" }}>{m.f1Score.toFixed(2)}</td>
                    <td style={{ textAlign: "right", color: "#e2e8f0", fontSize: "0.8rem" }}>{m.pai.toFixed(1)}</td>
                    <td style={{ textAlign: "right" }}>
                      <span className={m.status === "active" ? "badge-active" : m.status === "candidate" ? "badge-candidate" : "badge-suspended"}>
                        {m.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
