"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import BudgetCard from "@/components/budget-card";
import Card from "@/components/ui/card";
import api from "@/lib/api-client";
import type { Budget } from "@/lib/types";
import toast from "react-hot-toast";

type BudgetWithSpend = Budget & { spent?: number };

export default function BudgetsPage() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState("");
  const [period, setPeriod] = useState("monthly");

  const { data: budgets, isLoading } = useQuery({
    queryKey: ["budgets", "status"],
    queryFn: async () => {
      const res = await api.get<{ items: Budget[] }>("/budgets");
      const items = res.data.items;
      const withStatus = await Promise.all(
        items.map(async (budget) => {
          try {
            const status = await api.get<{ spend: number }>(
              `/budgets/${budget.id}/status`,
            );
            return { ...budget, spent: status.data.spend } as BudgetWithSpend;
          } catch {
            return { ...budget, spent: 0 } as BudgetWithSpend;
          }
        }),
      );
      return withStatus;
    },
  });

  const createBudget = useMutation({
    mutationFn: async () => {
      await api.post("/budgets", {
        name,
        amount: Number(amount),
        accountId: accountId || undefined,
        period,
        notificationThresholds: [0.5, 0.8, 0.9],
      });
    },
    onSuccess: () => {
      toast.success("Budget added");
      queryClient.invalidateQueries({ queryKey: ["budgets"] });
      setName("");
      setAmount("");
      setAccountId("");
      setFormOpen(false);
    },
    onError: () => toast.error("Failed to add budget"),
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm uppercase tracking-[0.1em] text-muted">
            Guardrails
          </div>
          <div className="text-2xl font-semibold">Budgets</div>
          <p className="text-sm text-muted">
            Track burn and alert on thresholds.
          </p>
        </div>
        <button
          onClick={() => setFormOpen((v) => !v)}
          className="rounded-full border border-accent/40 bg-accent/20 px-4 py-2 text-sm font-semibold text-accent transition hover:bg-accent/30"
        >
          {formOpen ? "Close form" : "Add budget"}
        </button>
      </div>

      {formOpen && (
        <Card className="space-y-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-slate-50">
                New budget
              </div>
              <p className="text-sm text-muted">
                Threshold alerts fire at 50/80/90%.
              </p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm text-muted" htmlFor="budget-name">
                Name
              </label>
              <input
                id="budget-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
                placeholder="Org-wide"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-muted" htmlFor="budget-amount">
                Amount
              </label>
              <input
                id="budget-amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                type="number"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
                placeholder="15000"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-muted" htmlFor="budget-account">
                Account (optional)
              </label>
              <input
                id="budget-account"
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
                placeholder="account id"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-muted" htmlFor="budget-period">
                Period
              </label>
              <select
                id="budget-period"
                aria-label="Budget period"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
              >
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                if (!name || !amount) {
                  toast.error("Name and amount are required");
                  return;
                }
                createBudget.mutate();
              }}
              className="rounded-full bg-accent/80 px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-accent"
            >
              Save budget
            </button>
            <button
              onClick={() => setFormOpen(false)}
              className="rounded-full border border-white/10 px-4 py-2 text-sm text-muted hover:border-accent hover:text-accent"
            >
              Cancel
            </button>
          </div>
        </Card>
      )}

      {isLoading && (
        <div className="text-sm text-muted">Loading budgets...</div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {(budgets || []).map((budget) => (
          <BudgetCard
            key={budget.id}
            name={budget.name}
            amount={budget.amount}
            spent={budget.spent ?? 0}
          />
        ))}
        {!(budgets || []).length && !isLoading && (
          <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 px-4 py-6 text-sm text-muted">
            No budgets yet. Add one to watch burn.
          </div>
        )}
      </div>
      <Card className="p-4 text-sm text-muted">
        Alerts are sent at 50/80/90% thresholds. Configure notification channels
        in Settings.
      </Card>
    </div>
  );
}
