"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import BudgetCard from "@/components/budget-card";
import CostChart from "@/components/charts/cost-chart";
import DateRangePicker from "@/components/date-range-picker";
import RecommendationCard from "@/components/recommendation-card";
import SummaryCard from "@/components/summary-card";
import api from "@/lib/api-client";
import type { DashboardResponse, Recommendation, Budget } from "@/lib/types";

export default function DashboardPage() {
  const { data: dashboard, isLoading: loadingDashboard } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const res = await api.get<DashboardResponse>("/costs/dashboard");
      return res.data;
    },
  });

  const { data: recommendations } = useQuery({
    queryKey: ["recommendations", "open"],
    queryFn: async () => {
      const res = await api.get<{ items: Recommendation[] }>(
        "/recommendations",
        { params: { status: "open" } },
      );
      return res.data.items;
    },
  });

  const { data: budgets } = useQuery({
    queryKey: ["budgets"],
    queryFn: async () => {
      const res = await api.get<{ items: Budget[] }>("/budgets");
      return res.data.items;
    },
  });

  const summary = useMemo(() => {
    const total = dashboard?.total || 0;
    const byService = dashboard?.byService?.[0]?._sum.amount || 0;
    return {
      total,
      topService: byService,
      anomalies: (dashboard?.daily || []).filter(
        (d) => d.amount > (total / (dashboard?.daily?.length || 1)) * 1.25,
      ).length,
      potentialSavings: (recommendations || [])
        .map((r) => r.potentialSavings || 0)
        .reduce((a, b) => a + b, 0),
    };
  }, [dashboard, recommendations]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="text-sm uppercase tracking-[0.12em] text-muted">
            Cloud spend
          </div>
          <div className="text-3xl font-semibold">Cost Overview</div>
          <p className="text-sm text-muted">
            Track spend, anomalies, and savings in one view.
          </p>
          <div className="flex flex-wrap gap-2 text-[12px] text-muted">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1 ring-1 ring-white/10">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Live sync enabled
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1 ring-1 ring-white/10">
              Updated
              <strong className="text-slate-100">last 5m</strong>
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <DateRangePicker />
          <button className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-accent/60 hover:text-accent">
            Export CSV
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Month-to-date"
          value={loadingDashboard ? "..." : `$${summary.total.toFixed(0)}`}
          helper="Past 30 days"
        />
        <SummaryCard
          title="Top service"
          value={loadingDashboard ? "..." : `$${summary.topService.toFixed(0)}`}
          helper={dashboard?.byService?.[0]?.service || "-"}
        />
        <SummaryCard
          title="Anomalies"
          value={loadingDashboard ? "..." : String(summary.anomalies)}
          helper="Above 25% of avg"
        />
        <SummaryCard
          title="Potential savings"
          value={`$${summary.potentialSavings.toFixed(0)}`}
          helper="Open recommendations"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2 space-y-4">
          <CostChart
            data={(dashboard?.daily || []).map((d) => ({
              date: new Date(d.date).toLocaleDateString(),
              amount: d.amount,
            }))}
            title="Daily spend"
          />
          <div className="grid gap-3 md:grid-cols-3">
            <SummaryCard
              title="Open recommendations"
              value={String(recommendations?.length || 0)}
              helper="Actionable items"
            />
            <SummaryCard
              title="Budgets tracked"
              value={String(budgets?.length || 0)}
              helper="Across accounts"
            />
            <SummaryCard
              title="Average daily"
              value={
                loadingDashboard
                  ? "..."
                  : `$${(summary.total / (dashboard?.daily?.length || 1)).toFixed(0)}`
              }
              helper="Current window"
            />
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted">Recommendations</div>
            <span className="text-[12px] text-muted">Top 4</span>
          </div>
          {(recommendations || []).slice(0, 4).map((rec) => (
            <RecommendationCard
              key={rec.id}
              title={rec.title}
              description={rec.description}
              potentialSavings={
                rec.potentialSavings
                  ? `$${rec.potentialSavings.toFixed(0)}`
                  : undefined
              }
              status={rec.status}
            />
          ))}
          {!recommendations?.length && (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 px-4 py-6 text-sm text-muted">
              No recommendations yet.
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm uppercase tracking-[0.1em] text-muted">
              Budgets
            </div>
            <p className="text-sm text-muted">
              Spend guardrails across accounts.
            </p>
          </div>
          <span className="text-[12px] text-muted">Alerts at 50/80/90%</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(budgets || []).map((budget) => (
            <BudgetCard
              key={budget.id}
              name={budget.name}
              amount={budget.amount}
              spent={0}
            />
          ))}
          {!(budgets || []).length && (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 px-4 py-6 text-sm text-muted">
              No budgets yet. Create one to monitor burn.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
