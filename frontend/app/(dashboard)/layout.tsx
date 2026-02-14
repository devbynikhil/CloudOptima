import Sidebar from "@/components/layout/sidebar";
import Topbar from "@/components/layout/topbar";
import AuthGuard from "@/components/auth-guard";
import React from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="flex min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100">
        <Sidebar />
        <div className="flex flex-1 flex-col">
          <Topbar />
          <main className="relative flex-1 p-6 lg:p-8">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_16%_18%,rgba(56,189,248,0.08),transparent_30%),radial-gradient(circle_at_82%_-10%,rgba(59,130,246,0.1),transparent_28%),linear-gradient(120deg,rgba(15,23,42,0.4),transparent_30%)]" />
            <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-6">
              {children}
            </div>
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
