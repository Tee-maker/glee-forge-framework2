import React from "react";
import { Link, useLocation } from "wouter";
import { Map, Activity, BarChart3, List, ShieldAlert } from "lucide-react";

const navItems = [
  { href: "/", label: "Crime Map", icon: Map },
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/predictions", label: "Predictions", icon: Activity },
  { href: "/incidents", label: "Incidents", icon: List },
  { href: "/patrols", label: "Patrols", icon: ShieldAlert },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground dark">
      {/* Sidebar */}
      <div className="w-64 border-r border-border bg-card flex flex-col">
        <div className="p-6">
          <h1 className="text-xl font-bold tracking-tight flex items-center gap-2 text-primary">
            <ShieldAlert className="w-6 h-6" />
            GeoCrimeIQ
          </h1>
          <p className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">Harare ZRP Command</p>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors ${
                  isActive
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-border">
          <div className="text-xs text-muted-foreground">
            System Status: <span className="text-green-500 font-medium">Online</span>
          </div>
        </div>
      </div>
      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        {children}
      </main>
    </div>
  );
}
