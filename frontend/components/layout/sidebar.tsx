"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUIStore } from "@/lib/store";
import { clsx } from "clsx";
import {
  Cloud,
  LineChart,
  ServerCog,
  Wallet,
  Settings,
  Clock3,
  CreditCard,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LineChart },
  { href: "/accounts", label: "Accounts", icon: Cloud },
  { href: "/resources", label: "Resources", icon: ServerCog },
  { href: "/recommendations", label: "Recommendations", icon: Wallet },
  { href: "/schedules", label: "Schedules", icon: Clock3 },
  { href: "/budgets", label: "Budgets", icon: CreditCard },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();

  return (
    <aside
      className={clsx(
        "sticky top-0 z-20 flex h-screen flex-col border-r border-white/5 bg-gradient-to-b from-slate-950/90 via-slate-950/70 to-slate-950/90 backdrop-blur-2xl",
        sidebarCollapsed ? "w-20" : "w-64",
      )}
    >
      <div className="flex items-center justify-between px-4 py-4">
        <div className="flex items-center gap-2">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-cyan-400/70 to-blue-500/60 shadow-[0_10px_40px_-20px_rgba(14,165,233,0.8)] ring-1 ring-accent/40" />
          {!sidebarCollapsed && (
            <div>
              <div className="text-sm font-semibold tracking-tight text-white">
                CloudOptima
              </div>
              <div className="text-[11px] uppercase text-muted">Insights</div>
            </div>
          )}
        </div>
        <button
          onClick={toggleSidebar}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/80 text-muted transition hover:border-accent/60 hover:text-accent"
          aria-label="Toggle navigation"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>
      <nav className="flex-1 space-y-1 px-2">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname?.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
            >
              <div
                className={clsx(
                  "group relative flex items-center gap-3 overflow-hidden rounded-xl px-3 py-2 text-sm font-medium transition duration-150",
                  active
                    ? "bg-white/5 text-white ring-1 ring-accent/40 shadow-[0_10px_40px_-25px_rgba(34,211,238,0.8)]"
                    : "text-slate-200 hover:bg-white/5 hover:text-white",
                )}
                title={sidebarCollapsed ? label : undefined}
              >
                {active && (
                  <span className="absolute inset-y-1 left-1 w-1 rounded-full bg-gradient-to-b from-cyan-400 to-blue-500" />
                )}
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 text-muted transition group-hover:text-accent">
                  <Icon className="h-4 w-4" />
                </span>
                {!sidebarCollapsed && <span>{label}</span>}
              </div>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 text-xs text-muted/80">
        {!sidebarCollapsed && <div className="mb-2 text-muted">Workspace</div>}
        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px] uppercase tracking-[0.08em] text-muted">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Online
          </div>
          {!sidebarCollapsed && <span className="text-muted">v0.1.0</span>}
        </div>
      </div>
    </aside>
  );
}
