"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import RecommendationCard from "@/components/recommendation-card";
import api from "@/lib/api-client";
import type { Recommendation } from "@/lib/types";
import toast from "react-hot-toast";

export default function RecommendationsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<string>("open");

  const { data: recommendations, isLoading } = useQuery({
    queryKey: ["recommendations", status],
    queryFn: async () => {
      const res = await api.get<{ items: Recommendation[] }>(
        "/recommendations",
        { params: status === "all" ? {} : { status } },
      );
      return res.data.items;
    },
  });

  const applyMutation = useMutation({
    mutationFn: async (id: string) => api.post(`/recommendations/${id}/apply`),
    onSuccess: () => {
      toast.success("Apply queued");
      queryClient.invalidateQueries({ queryKey: ["recommendations"] });
    },
    onError: () => toast.error("Failed to apply"),
  });

  const dismissMutation = useMutation({
    mutationFn: async (id: string) =>
      api.post(`/recommendations/${id}/dismiss`),
    onSuccess: () => {
      toast.success("Dismissed");
      queryClient.invalidateQueries({ queryKey: ["recommendations"] });
    },
    onError: () => toast.error("Failed to dismiss"),
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm uppercase tracking-[0.1em] text-muted">
            Insights
          </div>
          <div className="text-2xl font-semibold">Recommendations</div>
          <p className="text-sm text-muted">
            Generated from recent syncs and telemetry.
          </p>
        </div>
        <select
          id="recommendations-filter"
          aria-label="Filter recommendations by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
        >
          <option value="open">Open</option>
          <option value="applied">Applied</option>
          <option value="dismissed">Dismissed</option>
          <option value="all">All</option>
        </select>
      </div>

      {isLoading && (
        <div className="text-sm text-muted">Loading recommendations...</div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        {(recommendations || []).map((item) => (
          <RecommendationCard
            key={item.id}
            title={item.title}
            description={item.description}
            potentialSavings={
              item.potentialSavings
                ? `$${item.potentialSavings.toFixed(0)}`
                : undefined
            }
            status={item.status}
            onApply={
              item.status === "open"
                ? () => applyMutation.mutate(item.id)
                : undefined
            }
            onDismiss={
              item.status === "open"
                ? () => dismissMutation.mutate(item.id)
                : undefined
            }
          />
        ))}
        {!isLoading && (recommendations || []).length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 px-4 py-6 text-sm text-muted">
            No recommendations yet.
          </div>
        )}
      </div>
    </div>
  );
}
