import React from "react";
import { useListUsers, useGetAuditLog } from "@workspace/api-client-react";
import { Lock, Shield, Archive } from "lucide-react";

function timeAgo(minutes: number): string {
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / 1440)}d ago`;
}

function formatTs(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("en-ZW", { month: "numeric", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
}

export default function AdminPage() {
  const { data: users, isLoading: loadingUsers } = useListUsers();
  const { data: auditLog, isLoading: loadingLog } = useGetAuditLog();

  return (
    <div className="flex-1 overflow-auto grid-bg" style={{ background: "hsl(222 47% 5%)" }}>
      {/* Header */}
      <div className="px-6 pt-5 pb-4 flex items-start justify-between" style={{ borderBottom: "1px solid hsl(188 100% 42% / 0.1)" }}>
        <div>
          <p className="section-label mb-1">RBAC · IMMUTABLE LOG</p>
          <h1 className="text-xl font-bold tracking-tight">Admin & Audit</h1>
        </div>
        <span className="badge-enforced">RBAC ENFORCED</span>
      </div>

      <div className="p-6 space-y-5">
        {/* Users + Audit log */}
        <div className="grid grid-cols-5 gap-5">
          {/* Users table */}
          <div className="cmd-card col-span-3 p-4">
            <div className="mb-3">
              <p className="section-label">Users & roles</p>
              <p className="text-xs" style={{ color: "hsl(210 25% 55%)" }}>{users?.length ?? "—"} ACCOUNTS</p>
            </div>
            {loadingUsers ? (
              <div className="py-8 text-center section-label">Loading users...</div>
            ) : (
              <table className="w-full cmd-table">
                <thead>
                  <tr>
                    <th className="text-left">NAME</th>
                    <th className="text-left">ROLE</th>
                    <th className="text-left">STATION</th>
                    <th className="text-left">STATUS</th>
                    <th className="text-right">LAST ACTIVE</th>
                  </tr>
                </thead>
                <tbody>
                  {(users ?? []).map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div style={{ color: "#e2e8f0", fontSize: "0.82rem" }}>{u.name}</div>
                        <div style={{ color: "hsl(210 25% 45%)", fontSize: "0.65rem", fontFamily: "monospace" }}>{u.id}</div>
                      </td>
                      <td style={{ color: "hsl(210 25% 65%)", fontSize: "0.8rem" }}>{u.role}</td>
                      <td style={{ color: "hsl(210 25% 65%)", fontSize: "0.8rem" }}>{u.station}</td>
                      <td>
                        <span className={u.status === "active" ? "badge-active" : "badge-suspended"}>
                          {u.status}
                        </span>
                      </td>
                      <td style={{ textAlign: "right", color: "hsl(210 25% 55%)", fontSize: "0.78rem" }}>
                        {timeAgo(u.lastActiveMinutes)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Audit log */}
          <div className="cmd-card col-span-2 p-4">
            <div className="mb-3">
              <p className="section-label">Immutable audit log</p>
              <p className="text-xs" style={{ color: "hsl(210 25% 55%)" }}>APPEND-ONLY</p>
            </div>
            {loadingLog ? (
              <div className="py-8 text-center section-label">Loading log...</div>
            ) : (
              <div className="space-y-0">
                {(auditLog ?? []).map((entry) => (
                  <div key={entry.id} className="py-2.5" style={{ borderBottom: "1px solid hsl(188 100% 42% / 0.08)" }}>
                    <div className="text-sm font-medium" style={{ color: "#e2e8f0" }}>{entry.action}</div>
                    <div style={{ fontSize: "0.7rem", color: "hsl(210 25% 50%)", marginTop: "2px" }}>
                      {entry.actor} → {entry.target}
                    </div>
                    <div style={{ fontSize: "0.65rem", color: "hsl(210 25% 40%)", marginTop: "2px" }}>
                      {formatTs(entry.timestamp)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Info cards */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: Lock, label: "ENCRYPTION", text: "TLS 1.3 in transit. AES-256 at rest across PostGIS and object store." },
            { icon: Shield, label: "RBAC", text: "Least-privilege scopes for Analyst, Commander, Supervisor, Researcher, Admin." },
            { icon: Archive, label: "RETENTION", text: "Immutable audit log · nightly backups · 30-day recovery window." },
          ].map(({ icon: Icon, label, text }) => (
            <div key={label} className="cmd-card p-4 flex gap-3">
              <div className="mt-0.5 p-1.5 rounded-sm shrink-0" style={{ background: "hsl(188 100% 42% / 0.1)", border: "1px solid hsl(188 100% 42% / 0.2)" }}>
                <Icon className="w-3.5 h-3.5" style={{ color: "hsl(188 100% 52%)" }} />
              </div>
              <div>
                <p className="section-label mb-1">{label}</p>
                <p style={{ fontSize: "0.78rem", color: "hsl(210 25% 60%)", lineHeight: 1.5 }}>{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
