import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  useListIncidents,
  useGetHotspots,
  useCreateIncident,
  getListIncidentsQueryKey,
} from "@workspace/api-client-react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  useMapEvents,
} from "react-leaflet";
import L, { type LeafletMouseEvent } from "leaflet";
import "leaflet/dist/leaflet.css";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Crosshair,
  MapPin,
  Activity,
  Plus,
  X,
  AlertTriangle,
  Send,
} from "lucide-react";

// ── Leaflet default icon fix ─────────────────────────────────────────────────
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";
L.Marker.prototype.options.icon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// Blinking teal pin for the "pending" click location
const PENDING_ICON = L.divIcon({
  className: "",
  html: `<div style="
    width:20px;height:20px;border-radius:50%;
    background:hsl(188 100% 42%);
    border:3px solid #fff;
    box-shadow:0 0 0 3px hsl(188 100% 42% / 0.4), 0 2px 8px rgba(0,0,0,0.6);
    animation: pulse-ring 1.4s ease-out infinite;
  "></div>
  <style>
    @keyframes pulse-ring {
      0%   { box-shadow: 0 0 0 3px hsl(188 100% 42% / 0.4); }
      70%  { box-shadow: 0 0 0 12px hsl(188 100% 42% / 0); }
      100% { box-shadow: 0 0 0 3px hsl(188 100% 42% / 0); }
    }
  </style>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

// ── District rough bounding boxes (Harare) ───────────────────────────────────
function guessDistrict(lat: number, lng: number): string {
  if (lat > -17.74 && lng < 31.02) return "Borrowdale";
  if (lat > -17.76 && lng > 31.02 && lng < 31.06) return "Avondale";
  if (lat > -17.78 && lat <= -17.76 && lng > 31.00 && lng < 31.06) return "Harare CBD";
  if (lat > -17.82 && lat <= -17.78 && lng < 31.01) return "Warren Park";
  if (lat <= -17.82 && lat > -17.86 && lng < 30.99) return "Kuwadzana";
  if (lat <= -17.82 && lat > -17.86 && lng > 30.99 && lng < 31.03) return "Mbare";
  if (lat <= -17.82 && lat > -17.86 && lng >= 31.03) return "Highfield";
  if (lat <= -17.86 && lat > -17.90 && lng < 31.03) return "Glen Norah";
  if (lat <= -17.86 && lat > -17.90 && lng >= 31.03) return "Budiriro";
  if (lat > -17.78 && lat <= -17.82 && lng >= 31.06) return "Msasa";
  if (lat > -17.82 && lat <= -17.86 && lng >= 31.06) return "Mabvuku";
  if (lat <= -17.90) return "Chitungwiza";
  return "Rugare";
}

// ── Map-click handler component ───────────────────────────────────────────────
function ClickHandler({
  active,
  onMapClick,
}: {
  active: boolean;
  onMapClick: (latlng: { lat: number; lng: number }) => void;
}) {
  useMapEvents({
    click(e: LeafletMouseEvent) {
      if (active) onMapClick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

// ── Inline styled select ─────────────────────────────────────────────────────
function CmdSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label className="section-label block mb-1">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: "100%",
          background: "hsl(222 47% 5%)",
          border: "1px solid hsl(188 100% 42% / 0.2)",
          borderRadius: "2px",
          padding: "7px 10px",
          color: "#e2e8f0",
          fontSize: "0.82rem",
          outline: "none",
          cursor: "pointer",
        }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function CmdInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="section-label block mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: "100%",
          background: "hsl(222 47% 5%)",
          border: "1px solid hsl(188 100% 42% / 0.2)",
          borderRadius: "2px",
          padding: "7px 10px",
          color: "#e2e8f0",
          fontSize: "0.82rem",
          outline: "none",
          fontFamily: "inherit",
        }}
      />
    </div>
  );
}

// ── Incident quick-log form ───────────────────────────────────────────────────
interface FormState {
  crimeType: string;
  severity: string;
  district: string;
  location: string;
  description: string;
  occurredAt: string;
  lat: number;
  lng: number;
}

const EMPTY_FORM: Omit<FormState, "lat" | "lng"> = {
  crimeType: "theft",
  severity: "medium",
  district: "Harare CBD",
  location: "",
  description: "",
  occurredAt: new Date().toISOString().slice(0, 16),
};

function LogPanel({
  form,
  setForm,
  onSubmit,
  onClose,
  submitting,
}: {
  form: FormState;
  setForm: React.Dispatch<React.SetStateAction<FormState>>;
  onSubmit: () => void;
  onClose: () => void;
  submitting: boolean;
}) {
  const f = (key: keyof FormState) => (v: string) =>
    setForm((prev) => ({ ...prev, [key]: v }));

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        right: 0,
        width: "320px",
        height: "100%",
        background: "hsl(222 40% 7%)",
        borderLeft: "1px solid hsl(188 100% 42% / 0.2)",
        zIndex: 1000,
        display: "flex",
        flexDirection: "column",
        overflowY: "auto",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "16px 20px",
          borderBottom: "1px solid hsl(188 100% 42% / 0.12)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        <div>
          <p className="section-label" style={{ marginBottom: "2px" }}>
            LOG INCIDENT
          </p>
          <h3 style={{ color: "#e2e8f0", fontSize: "0.95rem", fontWeight: 600 }}>
            Quick Report
          </h3>
        </div>
        <button
          onClick={onClose}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "hsl(210 25% 45%)",
            padding: "4px",
          }}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Coordinates badge */}
      <div
        style={{
          margin: "12px 20px 0",
          padding: "8px 12px",
          background: "hsl(188 100% 42% / 0.07)",
          border: "1px solid hsl(188 100% 42% / 0.15)",
          borderRadius: "2px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <MapPin className="w-3.5 h-3.5" style={{ color: "hsl(188 100% 52%)", flexShrink: 0 }} />
        <div>
          <p
            style={{
              fontSize: "0.7rem",
              fontFamily: "monospace",
              color: "hsl(188 100% 52%)",
              letterSpacing: "0.03em",
            }}
          >
            {form.lat.toFixed(5)}, {form.lng.toFixed(5)}
          </p>
          <p style={{ fontSize: "0.65rem", color: "hsl(210 25% 45%)" }}>
            Drag the pin to adjust location
          </p>
        </div>
      </div>

      {/* Form fields */}
      <div style={{ padding: "16px 20px", flexGrow: 1, display: "flex", flexDirection: "column", gap: "14px" }}>
        <CmdSelect
          label="CRIME TYPE"
          value={form.crimeType}
          onChange={f("crimeType")}
          options={[
            { value: "theft", label: "Theft" },
            { value: "robbery", label: "Robbery" },
            { value: "burglary", label: "Burglary" },
            { value: "assault", label: "Assault" },
          ]}
        />
        <CmdSelect
          label="SEVERITY"
          value={form.severity}
          onChange={f("severity")}
          options={[
            { value: "low", label: "Low" },
            { value: "medium", label: "Medium" },
            { value: "high", label: "High" },
            { value: "critical", label: "Critical" },
          ]}
        />
        <CmdSelect
          label="DISTRICT"
          value={form.district}
          onChange={f("district")}
          options={[
            "Harare CBD","Mbare","Highfield","Chitungwiza","Glen Norah",
            "Budiriro","Warren Park","Kuwadzana","Mabvuku","Borrowdale",
            "Avondale","Rugare","Msasa","Newlands","Mount Pleasant",
          ].map((d) => ({ value: d, label: d }))}
        />
        <CmdInput
          label="LOCATION DESCRIPTION"
          value={form.location}
          onChange={f("location")}
          placeholder="e.g. Corner Samora / R. Mugabe Rd"
        />
        <CmdInput
          label="DATE / TIME"
          value={form.occurredAt}
          onChange={f("occurredAt")}
          type="datetime-local"
        />
        <div>
          <label className="section-label block mb-1">INCIDENT NOTES</label>
          <textarea
            value={form.description}
            onChange={(e) => f("description")(e.target.value)}
            placeholder="Brief situational notes…"
            rows={3}
            style={{
              width: "100%",
              background: "hsl(222 47% 5%)",
              border: "1px solid hsl(188 100% 42% / 0.2)",
              borderRadius: "2px",
              padding: "7px 10px",
              color: "#e2e8f0",
              fontSize: "0.82rem",
              outline: "none",
              fontFamily: "inherit",
              resize: "vertical",
            }}
          />
        </div>
      </div>

      {/* Submit */}
      <div
        style={{
          padding: "14px 20px",
          borderTop: "1px solid hsl(188 100% 42% / 0.12)",
          flexShrink: 0,
        }}
      >
        <button
          onClick={onSubmit}
          disabled={submitting}
          className="btn-teal w-full"
          style={{
            justifyContent: "center",
            padding: "10px",
            opacity: submitting ? 0.7 : 1,
            width: "100%",
          }}
        >
          <Send className="w-3.5 h-3.5" />
          {submitting ? "Submitting…" : "Submit Incident Report"}
        </button>
        <p
          style={{
            fontSize: "0.65rem",
            color: "hsl(210 25% 40%)",
            textAlign: "center",
            marginTop: "8px",
          }}
        >
          This report will be logged and audited.
        </p>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function MapPage() {
  const { toast } = useToast();
  const qc = useQueryClient();

  const [showHotspots, setShowHotspots] = useState(true);
  const [showIncidents, setShowIncidents] = useState(true);
  const [crimeType, setCrimeType] = useState<string | undefined>(undefined);
  const [logMode, setLogMode] = useState(false);
  const [pendingPin, setPendingPin] = useState<{ lat: number; lng: number } | null>(null);
  const [form, setForm] = useState<FormState>({ ...EMPTY_FORM, lat: 0, lng: 0 });

  const { data: incidents } = useListIncidents({
    crimeType: crimeType === "all" ? undefined : crimeType,
  });
  const { data: hotspots } = useGetHotspots({
    crimeType: crimeType === "all" ? undefined : crimeType,
  });

  const { mutate: createIncident, isPending } = useCreateIncident({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListIncidentsQueryKey() });
        setPendingPin(null);
        setLogMode(false);
        setForm({ ...EMPTY_FORM, lat: 0, lng: 0 });
        toast({
          title: "Incident logged",
          description: `${form.crimeType} · ${form.district} has been recorded and is live on the map.`,
          duration: 5000,
        });
      },
      onError: () => {
        toast({ title: "Submission failed", description: "Please try again.", duration: 4000 });
      },
    },
  });

  // Drop pin + open form on map click when log mode is on
  const handleMapClick = useCallback(
    (latlng: { lat: number; lng: number }) => {
      const district = guessDistrict(latlng.lat, latlng.lng);
      setPendingPin(latlng);
      setForm((prev) => ({
        ...prev,
        lat: latlng.lat,
        lng: latlng.lng,
        district,
        occurredAt: new Date().toISOString().slice(0, 16),
      }));
    },
    []
  );

  const handlePinDrag = useCallback((latlng: { lat: number; lng: number }) => {
    const district = guessDistrict(latlng.lat, latlng.lng);
    setPendingPin(latlng);
    setForm((prev) => ({ ...prev, lat: latlng.lat, lng: latlng.lng, district }));
  }, []);

  const handleSubmit = useCallback(() => {
    if (!pendingPin) return;
    createIncident({
      data: {
        crimeType: form.crimeType as any,
        severity: form.severity as any,
        district: form.district,
        latitude: form.lat,
        longitude: form.lng,
        location: form.location || undefined,
        description: form.description || undefined,
        occurredAt: new Date(form.occurredAt).toISOString(),
        status: "reported" as any,
      },
    });
  }, [pendingPin, form, createIncident]);

  const cancelLog = useCallback(() => {
    setLogMode(false);
    setPendingPin(null);
  }, []);

  const getSeverityColor = (sev: string) => {
    switch (sev) {
      case "critical": return "#ef4444";
      case "high": return "#f97316";
      case "medium": return "#f59e0b";
      default: return "#06b6d4";
    }
  };

  return (
    <div className="flex-1 flex h-full overflow-hidden" style={{ background: "hsl(222 47% 5%)" }}>
      {/* ── Sidebar ── */}
      <div
        className="flex flex-col shrink-0"
        style={{
          width: "220px",
          background: "hsl(222 40% 7%)",
          borderRight: "1px solid hsl(188 100% 42% / 0.1)",
          zIndex: 10,
        }}
      >
        {/* Header */}
        <div style={{ padding: "16px 16px 12px", borderBottom: "1px solid hsl(188 100% 42% / 0.1)" }}>
          <p className="section-label mb-1">TACTICAL OPERATIONS</p>
          <h2
            className="flex items-center gap-2"
            style={{ color: "#e2e8f0", fontSize: "0.95rem", fontWeight: 600 }}
          >
            <Crosshair className="w-4 h-4" style={{ color: "hsl(188 100% 52%)" }} />
            Crime Map
          </h2>
        </div>

        <div style={{ padding: "14px 16px", flex: 1, overflow: "auto", display: "flex", flexDirection: "column", gap: "18px" }}>
          {/* Log incident button */}
          <div>
            <button
              onClick={() => { setLogMode((v) => !v); if (logMode) cancelLog(); }}
              className={logMode ? "btn-teal" : "btn-teal-outline"}
              style={{ width: "100%", justifyContent: "center", padding: "8px" }}
            >
              {logMode ? (
                <><X className="w-3.5 h-3.5" /> Cancel log mode</>
              ) : (
                <><Plus className="w-3.5 h-3.5" /> Log incident</>
              )}
            </button>
            {logMode && (
              <p
                style={{
                  fontSize: "0.68rem",
                  color: "hsl(188 100% 52%)",
                  marginTop: "6px",
                  textAlign: "center",
                  animation: "pulse 2s ease-in-out infinite",
                }}
              >
                Click the map to drop a pin
              </p>
            )}
          </div>

          {/* Layers */}
          <div>
            <p className="section-label mb-2">LAYERS</p>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="layer-incidents" className="flex items-center gap-2 cursor-pointer" style={{ fontSize: "0.8rem", color: "hsl(210 25% 60%)" }}>
                  <MapPin className="w-3.5 h-3.5" style={{ color: "hsl(188 100% 52%)" }} /> Incidents
                </Label>
                <Switch id="layer-incidents" checked={showIncidents} onCheckedChange={setShowIncidents} />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="layer-hotspots" className="flex items-center gap-2 cursor-pointer" style={{ fontSize: "0.8rem", color: "hsl(210 25% 60%)" }}>
                  <Activity className="w-3.5 h-3.5" style={{ color: "#ef4444" }} /> ML Hotspots
                </Label>
                <Switch id="layer-hotspots" checked={showHotspots} onCheckedChange={setShowHotspots} />
              </div>
            </div>
          </div>

          {/* Filter */}
          <div>
            <p className="section-label mb-2">FILTER</p>
            <select
              value={crimeType || "all"}
              onChange={(e) => setCrimeType(e.target.value)}
              style={{
                width: "100%",
                background: "hsl(222 47% 5%)",
                border: "1px solid hsl(188 100% 42% / 0.2)",
                borderRadius: "2px",
                padding: "7px 10px",
                color: "#e2e8f0",
                fontSize: "0.8rem",
                outline: "none",
              }}
            >
              <option value="all">All Crimes</option>
              <option value="robbery">Robbery</option>
              <option value="theft">Theft</option>
              <option value="burglary">Burglary</option>
              <option value="assault">Assault</option>
            </select>
          </div>

          {/* Stats */}
          <div
            style={{
              padding: "10px 12px",
              background: "hsl(222 47% 5%)",
              border: "1px solid hsl(188 100% 42% / 0.1)",
              borderRadius: "2px",
            }}
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: "hsl(38 92% 50%)" }} />
              <div>
                <p style={{ fontSize: "0.72rem", color: "#e2e8f0", fontWeight: 500 }}>
                  {incidents?.length ?? 0} incidents · {hotspots?.length ?? 0} hotspots
                </p>
                <p style={{ fontSize: "0.65rem", color: "hsl(210 25% 45%)", marginTop: "2px" }}>
                  Live feed active
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Map ── */}
      <div className="flex-1 relative" style={{ cursor: logMode ? "crosshair" : "default" }}>
        <MapContainer
          center={[-17.8252, 31.0335]}
          zoom={12}
          style={{ height: "100%", width: "100%", zIndex: 0 }}
          zoomControl={false}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          />

          <ClickHandler active={logMode && !pendingPin} onMapClick={handleMapClick} />

          {/* Pending drop pin */}
          {pendingPin && (
            <Marker
              position={[pendingPin.lat, pendingPin.lng]}
              icon={PENDING_ICON}
              draggable
              eventHandlers={{
                dragend(e) {
                  const { lat, lng } = (e.target as L.Marker).getLatLng();
                  handlePinDrag({ lat, lng });
                },
              }}
            />
          )}

          {/* Hotspot circles */}
          {showHotspots &&
            hotspots?.map((h) => (
              <Circle
                key={`h-${h.id}`}
                center={[h.centroidLat, h.centroidLng]}
                radius={h.radius}
                pathOptions={{
                  color:
                    h.riskLevel === "critical"
                      ? "#ef4444"
                      : h.riskLevel === "high"
                      ? "#f97316"
                      : "#f59e0b",
                  fillOpacity: h.riskLevel === "critical" ? 0.35 : 0.15,
                  weight: 1,
                }}
              >
                <Popup>
                  <div style={{ minWidth: "160px" }}>
                    <div style={{ fontWeight: 600, marginBottom: "4px" }}>{h.label || h.district}</div>
                    <div style={{ fontSize: "0.75rem", color: "#ef4444", textTransform: "capitalize" }}>
                      {h.riskLevel} risk
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "#6b7280", marginTop: "2px" }}>
                      {h.incidentCount} incidents
                    </div>
                  </div>
                </Popup>
              </Circle>
            ))}

          {/* Incident markers */}
          {showIncidents &&
            incidents?.map((inc) => (
              <Marker key={`i-${inc.id}`} position={[inc.latitude, inc.longitude]}>
                <Popup>
                  <div style={{ minWidth: "200px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                      <span
                        style={{
                          fontSize: "0.65rem",
                          fontWeight: 600,
                          letterSpacing: "0.08em",
                          textTransform: "uppercase",
                          background: getSeverityColor(inc.severity),
                          color: "#fff",
                          padding: "1px 8px",
                          borderRadius: "2px",
                        }}
                      >
                        {inc.severity}
                      </span>
                      <span style={{ fontSize: "0.7rem", color: "#9ca3af" }}>
                        {new Date(inc.occurredAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div style={{ fontWeight: 600, fontSize: "0.88rem", textTransform: "capitalize" }}>
                      {inc.crimeType}
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "#6b7280", marginTop: "2px" }}>
                      {inc.location || inc.district}
                    </div>
                    {inc.description && (
                      <div
                        style={{
                          fontSize: "0.72rem",
                          marginTop: "6px",
                          padding: "5px 8px",
                          background: "#f9fafb",
                          borderRadius: "2px",
                          fontStyle: "italic",
                          color: "#374151",
                        }}
                      >
                        "{inc.description}"
                      </div>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}
        </MapContainer>

        {/* HUD top-right */}
        <div style={{ position: "absolute", top: "12px", right: pendingPin ? "332px" : "12px", zIndex: 500, transition: "right 0.2s" }}>
          <div
            style={{
              background: "hsl(222 40% 7% / 0.92)",
              border: "1px solid hsl(188 100% 42% / 0.2)",
              borderRadius: "2px",
              padding: "8px 14px",
              display: "flex",
              alignItems: "center",
              gap: "16px",
              backdropFilter: "blur(8px)",
            }}
          >
            <div>
              <div className="section-label">COORDINATES</div>
              <div style={{ fontSize: "0.72rem", fontFamily: "monospace", color: "hsl(188 100% 52%)" }}>
                17°49′30.7″S 31°02′00.6″E
              </div>
            </div>
            <div style={{ width: "1px", height: "28px", background: "hsl(188 100% 42% / 0.2)" }} />
            <div>
              <div className="section-label">SECTOR</div>
              <div style={{ fontSize: "0.72rem", fontFamily: "monospace", color: "hsl(188 100% 52%)" }}>
                ALPHA-CHARLIE
              </div>
            </div>
          </div>
        </div>

        {/* Log mode banner */}
        {logMode && !pendingPin && (
          <div
            style={{
              position: "absolute",
              bottom: "24px",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 500,
              background: "hsl(188 100% 42%)",
              color: "hsl(222 47% 5%)",
              padding: "8px 20px",
              borderRadius: "2px",
              fontSize: "0.78rem",
              fontWeight: 600,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              boxShadow: "0 4px 20px hsl(188 100% 42% / 0.4)",
            }}
          >
            <Plus className="w-4 h-4" /> Click anywhere on the map to place incident pin
          </div>
        )}

        {/* Slide-in log panel */}
        {pendingPin && (
          <LogPanel
            form={form}
            setForm={setForm}
            onSubmit={handleSubmit}
            onClose={cancelLog}
            submitting={isPending}
          />
        )}
      </div>
    </div>
  );
}
