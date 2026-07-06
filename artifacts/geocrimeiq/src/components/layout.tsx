import React from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, Map, Brain, Crosshair, FileText, Shield, LogOut } from "lucide-react";
import { useAuth } from "@/context/auth";

const navItems = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/map", label: "Crime Map", icon: Map },
  { href: "/predictions", label: "Predictions", icon: Brain },
  { href: "/patrols", label: "Patrol Recommender", icon: Crosshair },
  { href: "/reports", label: "Reports", icon: FileText },
  { href: "/admin", label: "Admin & Audit", icon: Shield },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="flex h-screen overflow-hidden dark grid-bg" style={{ background: "hsl(222 47% 5%)", color: "hsl(210 40% 95%)" }}>
      {/* Sidebar */}
      <div className="w-52 flex flex-col shrink-0" style={{ background: "hsl(222 47% 4%)", borderRight: "1px solid hsl(188 100% 42% / 0.1)" }}>
        {/* Logo */}
        <div className="px-5 pt-5 pb-4" style={{ borderBottom: "1px solid hsl(188 100% 42% / 0.1)" }}>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-6 h-6 rounded-sm flex items-center justify-center" style={{ background: "hsl(188 100% 42%)" }}>
              <Shield className="w-3.5 h-3.5" style={{ color: "hsl(222 47% 5%)" }} />
            </div>
            <span className="font-bold text-sm tracking-wide" style={{ color: "hsl(188 100% 52%)" }}>GEOCRIMEIQ</span>
          </div>
          <p className="section-label" style={{ paddingLeft: "32px" }}>ZRP · HARARE METRO</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 px-2 space-y-0.5">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-3 py-2 transition-colors rounded-sm"
                style={{
                  background: isActive ? "hsl(188 100% 42% / 0.12)" : "transparent",
                  color: isActive ? "hsl(188 100% 52%)" : "hsl(210 25% 55%)",
                  borderLeft: isActive ? "2px solid hsl(188 100% 42%)" : "2px solid transparent",
                  fontSize: "0.8rem",
                  fontWeight: isActive ? 500 : 400,
                }}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User + logout */}
        {user && (
          <div className="px-4 py-3" style={{ borderTop: "1px solid hsl(188 100% 42% / 0.1)" }}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-medium truncate" style={{ color: "#e2e8f0" }}>{user.name}</div>
                <div style={{ fontSize: "0.65rem", color: "hsl(210 25% 45%)" }}>{user.role}</div>
                <div style={{ fontSize: "0.6rem", color: "hsl(210 25% 35%)", fontFamily: "monospace" }}>{user.id}</div>
              </div>
              <button
                onClick={logout}
                title="Sign out"
                style={{ background: "none", border: "none", cursor: "pointer", color: "hsl(210 25% 40%)", padding: "2px", marginTop: "1px", flexShrink: 0 }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "hsl(0 84% 60%)")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "hsl(210 25% 40%)")}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: "hsl(142 71% 45%)" }} />
              <span style={{ fontSize: "0.65rem", color: "hsl(142 71% 55%)", letterSpacing: "0.05em" }}>LSTM v2.6</span>
              <span style={{ fontSize: "0.6rem", color: "hsl(210 25% 35%)", marginLeft: "2px" }}>06:00 UTC</span>
            </div>
          </div>
        )}
      </div>

      {/* Main */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {children}
      </main>
    </div>
  );
}
