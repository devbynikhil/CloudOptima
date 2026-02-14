"use client";

import { Bell, Search, UserCircle2 } from "lucide-react";
import { useTheme } from "next-themes";
import { useAuthStore } from "@/lib/store";

export default function Topbar() {
  const { theme, setTheme } = useTheme();
  const { token } = useAuthStore();

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/5 bg-gradient-to-r from-slate-950/85 via-slate-950/70 to-slate-900/75 px-6 py-4 backdrop-blur-2xl">
      <div className="flex items-center gap-3 text-sm text-muted">
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 shadow-[0_10px_40px_-28px_rgba(15,23,42,0.8)]">
          <Search className="h-4 w-4 text-muted" />
          <input
            className="w-64 bg-transparent text-sm text-slate-100 placeholder:text-muted focus:outline-none"
            placeholder="Search resources, accounts, schedules"
          />
        </div>
        <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-muted ring-1 ring-white/5 sm:flex">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_0_6px_rgba(52,211,153,0.12)]" />
          Live data
        </div>
      </div>
      <div className="flex items-center gap-3 text-sm">
        <button
          className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-100 transition hover:border-accent/60 hover:text-accent"
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          aria-label="Toggle theme"
        >
          {theme === "light" ? "Dark" : "Light"}
        </button>
        <button
          className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-muted transition hover:border-accent/60 hover:text-accent"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-accent" />
        </button>
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-muted shadow-[0_10px_40px_-28px_rgba(15,23,42,0.8)]">
          <UserCircle2 className="h-5 w-5" />
          <div className="leading-tight">
            <div className="text-sm font-semibold text-slate-100">
              {token ? "Signed in" : "Guest"}
            </div>
            <div className="text-[11px] uppercase tracking-[0.08em] text-muted">
              Workspace
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
