import React from "react";
import { useListReports, useGenerateReport } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListReportsQueryKey } from "@workspace/api-client-react";
import { Download, FileText, Plus } from "lucide-react";

const TEMPLATES = [
  "Daily patrol briefing",
  "Weekly hotspot digest",
  "Model performance memo",
  "District risk profile",
  "Incident CSV export",
];

const TEMPLATE_TYPES: Record<string, string> = {
  "Daily patrol briefing": "24-hour",
  "Weekly hotspot digest": "7-day",
  "Model performance memo": "monthly",
  "District risk profile": "district",
  "Incident CSV export": "csv",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-ZW", { year: "numeric", month: "short", day: "numeric" });
}

function formatSize(kb: number) {
  return kb >= 1000 ? `${(kb / 1000).toFixed(1)} MB` : `${kb} KB`;
}

export default function ReportsPage() {
  const qc = useQueryClient();
  const { data: reports, isLoading } = useListReports();
  const { mutate: generate, isPending } = useGenerateReport({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListReportsQueryKey() });
      },
    },
  });

  return (
    <div className="flex-1 overflow-auto grid-bg" style={{ background: "hsl(222 47% 5%)" }}>
      {/* Header */}
      <div className="px-6 pt-5 pb-4 flex items-start justify-between" style={{ borderBottom: "1px solid hsl(188 100% 42% / 0.1)" }}>
        <div>
          <p className="section-label mb-1">AUTO-GENERATED COMMAND OUTPUTS</p>
          <h1 className="text-xl font-bold tracking-tight">Reports & Briefings</h1>
        </div>
        <button
          className="btn-teal"
          onClick={() => generate({ data: { type: "24-hour" } })}
          disabled={isPending}
        >
          <Plus className="w-3.5 h-3.5" /> Generate briefing
        </button>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-3 gap-5">
          {/* Recent reports */}
          <div className="cmd-card col-span-2 p-5">
            <div className="mb-4">
              <p className="section-label">Recent reports</p>
              <p className="text-xs" style={{ color: "hsl(210 25% 55%)" }}>SIGNED & VERSIONED</p>
            </div>
            {isLoading ? (
              <div className="py-10 text-center section-label">Loading reports...</div>
            ) : (
              <div className="space-y-1">
                {(reports ?? []).map((r) => (
                  <div key={r.id} className="flex items-center justify-between py-3" style={{ borderBottom: "1px solid hsl(188 100% 42% / 0.08)" }}>
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 p-1.5 rounded-sm" style={{ background: "hsl(188 100% 42% / 0.1)", border: "1px solid hsl(188 100% 42% / 0.2)" }}>
                        <FileText className="w-3.5 h-3.5" style={{ color: "hsl(188 100% 52%)" }} />
                      </div>
                      <div>
                        <div className="text-sm font-medium" style={{ color: "#e2e8f0" }}>{r.title}</div>
                        <div style={{ fontSize: "0.7rem", color: "hsl(210 25% 45%)", marginTop: "2px" }}>
                          {r.id} · {r.type} · {r.format} · {formatSize(r.sizeKb)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span style={{ fontSize: "0.7rem", color: "hsl(210 25% 45%)" }}>{formatDate(r.createdAt)}</span>
                      <button className="btn-teal-outline">
                        <Download className="w-3 h-3" /> Download
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right panel */}
          <div className="space-y-4">
            {/* Templates */}
            <div className="cmd-card p-4">
              <div className="mb-3">
                <p className="section-label">Templates</p>
                <p className="text-xs" style={{ color: "hsl(210 25% 55%)" }}>ONE-CLICK GENERATION</p>
              </div>
              <div className="space-y-1">
                {TEMPLATES.map((tpl) => (
                  <button
                    key={tpl}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-sm transition-colors text-left"
                    style={{ border: "1px solid hsl(188 100% 42% / 0.12)", fontSize: "0.8rem", color: "#e2e8f0" }}
                    onClick={() => generate({ data: { type: TEMPLATE_TYPES[tpl] ?? "24-hour" } })}
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-3.5 h-3.5" style={{ color: "hsl(188 100% 52%)" }} />
                      {tpl}
                    </div>
                    <span style={{ color: "hsl(188 100% 52%)" }}>→</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Retention */}
            <div className="cmd-card p-4">
              <div className="mb-3">
                <p className="section-label">Retention</p>
                <p className="text-xs" style={{ color: "hsl(210 25% 55%)" }}>DATA-GOVERNANCE</p>
              </div>
              <ul className="space-y-2">
                {[
                  "Reports retained 90 days",
                  "Backups nightly · 30-day rolling",
                  "TLS 1.3 in transit · AES-256 at rest",
                  "Immutable audit log",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span style={{ color: "hsl(188 100% 42%)", marginTop: "1px" }}>·</span>
                    <span style={{ fontSize: "0.78rem", color: "hsl(210 25% 60%)" }}>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
