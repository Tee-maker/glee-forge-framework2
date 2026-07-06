import React, { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/auth";
import { Shield, Eye, EyeOff, AlertTriangle } from "lucide-react";

export default function LoginPage() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const [officerId, setOfficerId] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!officerId || !pin) {
      setError("Officer ID and PIN are required.");
      return;
    }
    setLoading(true);
    setError("");
    // brief artificial delay for UX
    setTimeout(() => {
      const ok = login(officerId, pin);
      if (ok) {
        setLocation("/");
      } else {
        setError("Invalid Officer ID or PIN. Access denied.");
        setLoading(false);
      }
    }, 600);
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center grid-bg"
      style={{ background: "hsl(222 47% 5%)" }}
    >
      {/* Top strip */}
      <div
        className="fixed top-0 inset-x-0 flex items-center justify-between px-8 py-2"
        style={{ background: "hsl(222 47% 4%)", borderBottom: "1px solid hsl(188 100% 42% / 0.1)" }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-5 h-5 rounded-sm flex items-center justify-center"
            style={{ background: "hsl(188 100% 42%)" }}
          >
            <Shield className="w-3 h-3" style={{ color: "hsl(222 47% 5%)" }} />
          </div>
          <span className="font-bold text-xs tracking-widest" style={{ color: "hsl(188 100% 52%)" }}>
            GEOCRIMEIQ
          </span>
        </div>
        <span className="section-label">ZRP · HARARE METRO · COMMAND CENTRE</span>
        <span className="badge-nominal">SYSTEM SECURE</span>
      </div>

      {/* Card */}
      <div
        className="w-full max-w-sm"
        style={{
          background: "hsl(222 40% 8%)",
          border: "1px solid hsl(188 100% 42% / 0.2)",
          borderRadius: "2px",
          padding: "40px 36px",
        }}
      >
        {/* Icon + title */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-14 h-14 rounded-sm flex items-center justify-center mb-4"
            style={{
              background: "hsl(188 100% 42% / 0.1)",
              border: "1px solid hsl(188 100% 42% / 0.3)",
            }}
          >
            <Shield className="w-7 h-7" style={{ color: "hsl(188 100% 52%)" }} />
          </div>
          <p className="section-label mb-1">RESTRICTED ACCESS</p>
          <h1 className="text-lg font-bold tracking-tight text-center" style={{ color: "#e2e8f0" }}>
            Operator Authentication
          </h1>
          <p className="text-xs text-center mt-1" style={{ color: "hsl(210 25% 45%)" }}>
            Authorised personnel only. All access is logged and audited.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Officer ID */}
          <div>
            <label className="section-label block mb-1.5">OFFICER ID</label>
            <input
              type="text"
              value={officerId}
              onChange={(e) => setOfficerId(e.target.value)}
              placeholder="ZRP-ADM-001"
              autoFocus
              style={{
                width: "100%",
                background: "hsl(222 47% 5%)",
                border: "1px solid hsl(188 100% 42% / 0.2)",
                borderRadius: "2px",
                padding: "9px 12px",
                color: "#e2e8f0",
                fontSize: "0.85rem",
                fontFamily: "monospace",
                letterSpacing: "0.05em",
                outline: "none",
              }}
              onFocus={(e) => (e.target.style.borderColor = "hsl(188 100% 42% / 0.6)")}
              onBlur={(e) => (e.target.style.borderColor = "hsl(188 100% 42% / 0.2)")}
            />
          </div>

          {/* PIN */}
          <div>
            <label className="section-label block mb-1.5">ACCESS PIN</label>
            <div className="relative">
              <input
                type={showPin ? "text" : "password"}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
                maxLength={8}
                style={{
                  width: "100%",
                  background: "hsl(222 47% 5%)",
                  border: "1px solid hsl(188 100% 42% / 0.2)",
                  borderRadius: "2px",
                  padding: "9px 36px 9px 12px",
                  color: "#e2e8f0",
                  fontSize: "0.85rem",
                  fontFamily: "monospace",
                  letterSpacing: "0.1em",
                  outline: "none",
                }}
                onFocus={(e) => (e.target.style.borderColor = "hsl(188 100% 42% / 0.6)")}
                onBlur={(e) => (e.target.style.borderColor = "hsl(188 100% 42% / 0.2)")}
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                style={{
                  position: "absolute", right: "10px", top: "50%",
                  transform: "translateY(-50%)", background: "none",
                  border: "none", cursor: "pointer", color: "hsl(210 25% 45%)",
                  padding: 0,
                }}
              >
                {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div
              className="flex items-center gap-2 px-3 py-2.5 rounded-sm"
              style={{ background: "hsl(0 84% 60% / 0.1)", border: "1px solid hsl(0 84% 60% / 0.3)" }}
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" style={{ color: "hsl(0 84% 65%)" }} />
              <span style={{ fontSize: "0.78rem", color: "hsl(0 84% 65%)" }}>{error}</span>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full btn-teal"
            style={{ justifyContent: "center", padding: "10px", marginTop: "8px", opacity: loading ? 0.7 : 1 }}
          >
            {loading ? "Authenticating…" : "Authenticate"}
          </button>
        </form>

        {/* Demo hint */}
        <div
          className="mt-6 p-3 rounded-sm"
          style={{ background: "hsl(188 100% 42% / 0.05)", border: "1px solid hsl(188 100% 42% / 0.1)" }}
        >
          <p className="section-label mb-2">DEMO CREDENTIALS</p>
          <div className="space-y-1" style={{ fontSize: "0.72rem", fontFamily: "monospace", color: "hsl(210 25% 55%)" }}>
            <div><span style={{ color: "hsl(188 100% 52%)" }}>ZRP-ADM-001</span> / <span>2601</span> — Admin</div>
            <div><span style={{ color: "hsl(188 100% 52%)" }}>ZRP-CMD-042</span> / <span>1984</span> — Commander</div>
            <div><span style={{ color: "hsl(188 100% 52%)" }}>ZRP-ANL-007</span> / <span>4471</span> — Analyst</div>
          </div>
        </div>
      </div>

      <p className="mt-6 section-label">
        GEOCRIMEIQ COMMAND CENTRE · ZIMBABWE REPUBLIC POLICE · HARARE METRO
      </p>
    </div>
  );
}
