import React from "react";
import { useGetPatrolRecommendations } from "@workspace/api-client-react";
import { MapContainer, TileLayer, Circle, Popup } from "react-leaflet";
import { Users, Crosshair } from "lucide-react";
import "leaflet/dist/leaflet.css";

export default function PatrolsPage() {
  const { data: patrols, isLoading } = useGetPatrolRecommendations();

  return (
    <div className="flex-1 overflow-hidden grid-bg flex flex-col" style={{ background: "hsl(222 47% 5%)" }}>
      {/* Header */}
      <div className="px-6 pt-5 pb-4 shrink-0" style={{ borderBottom: "1px solid hsl(188 100% 42% / 0.1)" }}>
        <p className="section-label mb-1">HUMAN-IN-THE-LOOP</p>
        <h1 className="text-xl font-bold tracking-tight">Patrol Recommender</h1>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left: zone list */}
        <div className="w-80 shrink-0 overflow-auto p-4 space-y-3" style={{ borderRight: "1px solid hsl(188 100% 42% / 0.1)" }}>
          {isLoading ? (
            <div className="py-10 text-center section-label">Calculating routes...</div>
          ) : (
            (patrols ?? []).map((p) => (
              <div key={p.id} className="cmd-card p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className={p.priority === "critical" ? "badge-critical" : p.priority === "high" ? "badge-high" : "badge-medium"}>
                    {p.priority} priority
                  </span>
                  <span style={{ fontSize: "0.65rem", color: "hsl(210 25% 45%)" }}>{p.timeSlot ?? "Immediate"}</span>
                </div>
                <h3 className="font-semibold text-sm mb-1" style={{ color: "#e2e8f0" }}>{p.district} Sector</h3>
                <p className="text-xs mb-3 leading-relaxed" style={{ color: "hsl(210 25% 55%)" }}>{p.reasoning}</p>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5" style={{ fontSize: "0.72rem", color: "hsl(188 100% 52%)" }}>
                    <Users className="w-3 h-3" /> {p.assignedUnits} Units Required
                  </span>
                  <span className="flex items-center gap-1.5" style={{ fontSize: "0.72rem", color: "hsl(188 100% 52%)" }}>
                    <Crosshair className="w-3 h-3" /> {p.coverageRadius}m Radius
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right: map */}
        <div className="flex-1" style={{ zIndex: 0 }}>
          <MapContainer center={[-17.8252, 31.0335]} zoom={11} style={{ height: "100%", width: "100%" }}>
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" attribution="&copy; CARTO" />
            {(patrols ?? []).map((p) => (
              <Circle key={p.id} center={[p.latitude, p.longitude]} radius={p.coverageRadius}
                pathOptions={{
                  color: p.priority === "critical" ? "#ef4444" : p.priority === "high" ? "#f97316" : "#06b6d4",
                  fillOpacity: 0.15, weight: 1.5, dashArray: "4 3",
                }}
              >
                <Popup>
                  <div style={{ fontWeight: 600 }}>{p.district} Patrol</div>
                  <div style={{ fontSize: "0.75rem" }}>Priority: {p.priority}</div>
                  <div style={{ fontSize: "0.75rem" }}>{p.assignedUnits} Units · {p.coverageRadius}m</div>
                </Popup>
              </Circle>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}
