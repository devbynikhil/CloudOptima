"use client";

import api from "@/lib/api-client";
import { useAuthStore } from "@/lib/store";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const setToken = useAuthStore((s) => s.setToken);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/auth/register", { email, password, name });
      setToken(res.data.token);
      toast.success("Account created");
      router.push("/dashboard");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(34,211,238,0.08),transparent_35%),radial-gradient(circle_at_80%_10%,rgba(59,130,246,0.1),transparent_35%)]" />
      <div className="relative w-full max-w-2xl rounded-3xl border border-white/10 bg-white/5 p-8 shadow-[0_25px_90px_-60px_rgba(34,211,238,0.6)] ring-1 ring-white/10 backdrop-blur-2xl">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="space-y-3">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400/70 to-blue-500/70 ring-1 ring-accent/50" />
            <div>
              <div className="text-sm uppercase tracking-[0.12em] text-muted">
                CloudOptima
              </div>
              <div className="text-3xl font-semibold text-slate-50">
                Create account
              </div>
              <p className="text-sm text-muted">
                Start optimizing your cloud costs.
              </p>
            </div>
            <div className="grid gap-2 text-[12px] text-muted">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 ring-1 ring-white/10">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Free trial ready
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 ring-1 ring-white/10">
                <span className="h-2 w-2 rounded-full bg-cyan-300" />
                SOC2-friendly data flows
              </div>
            </div>
          </div>
          <div className="w-full max-w-sm space-y-4 rounded-2xl border border-white/10 bg-slate-950/60 p-5 ring-1 ring-white/5">
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label className="text-sm text-muted" htmlFor="register-name">
                  Name
                </label>
                <input
                  id="register-name"
                  type="text"
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  autoComplete="name"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-muted" htmlFor="register-email">
                  Email
                </label>
                <input
                  id="register-email"
                  type="email"
                  required
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <label
                  className="text-sm text-muted"
                  htmlFor="register-password"
                >
                  Password
                </label>
                <input
                  id="register-password"
                  type="password"
                  required
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-accent/80 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-accent disabled:opacity-60"
              >
                {loading ? "Creating..." : "Create Account"}
              </button>
            </form>
            <p className="text-center text-sm text-muted">
              Already have an account?{" "}
              <a href="/login" className="text-accent">
                Sign in
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
