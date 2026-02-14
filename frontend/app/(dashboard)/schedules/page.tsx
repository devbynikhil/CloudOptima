"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Card from "@/components/ui/card";
import { DataTable, TableActions } from "@/components/ui/table";
import api from "@/lib/api-client";
import type { Schedule } from "@/lib/types";
import toast from "react-hot-toast";

export default function SchedulesPage() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [accountId, setAccountId] = useState("");
  const [resourceId, setResourceId] = useState("");
  const [actionType, setActionType] = useState("stop");
  const [scheduleCron, setScheduleCron] = useState("0 20 * * 1-5");
  const [timezone, setTimezone] = useState("UTC");

  const { data: schedules, isLoading } = useQuery({
    queryKey: ["schedules"],
    queryFn: async () => {
      const res = await api.get<{ items: Schedule[] }>("/schedules");
      return res.data.items;
    },
  });

  const createSchedule = useMutation({
    mutationFn: async () => {
      await api.post("/schedules", {
        accountId,
        resourceId: resourceId || undefined,
        actionType,
        scheduleCron,
        timezone,
        enabled: true,
      });
    },
    onSuccess: () => {
      toast.success("Schedule created");
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
      setFormOpen(false);
      setResourceId("");
    },
    onError: () => toast.error("Failed to create schedule"),
  });

  const deleteSchedule = useMutation({
    mutationFn: async (id: string) => api.delete(`/schedules/${id}`),
    onSuccess: () => {
      toast.success("Schedule deleted");
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
    },
    onError: () => toast.error("Failed to delete schedule"),
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm uppercase tracking-[0.1em] text-muted">
            Automation
          </div>
          <div className="text-2xl font-semibold">Schedules</div>
          <p className="text-sm text-muted">
            Automate stop/start and other actions.
          </p>
        </div>
        <button
          onClick={() => setFormOpen((v) => !v)}
          className="rounded-full border border-accent/40 bg-accent/20 px-4 py-2 text-sm font-semibold text-accent transition hover:bg-accent/30"
        >
          {formOpen ? "Close form" : "New schedule"}
        </button>
      </div>

      {formOpen && (
        <Card className="space-y-4 p-5">
          <div className="text-sm font-semibold text-slate-50">
            Create schedule
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label
                className="text-sm text-muted"
                htmlFor="schedule-account-id"
              >
                Account ID
              </label>
              <input
                id="schedule-account-id"
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
                placeholder="account id"
              />
            </div>
            <div className="space-y-2">
              <label
                className="text-sm text-muted"
                htmlFor="schedule-resource-id"
              >
                Resource ID (optional)
              </label>
              <input
                id="schedule-resource-id"
                value={resourceId}
                onChange={(e) => setResourceId(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
                placeholder="resource id"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-muted" htmlFor="schedule-action">
                Action
              </label>
              <select
                id="schedule-action"
                aria-label="Select action"
                value={actionType}
                onChange={(e) => setActionType(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
              >
                <option value="stop">Stop</option>
                <option value="start">Start</option>
                <option value="snapshot">Snapshot</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm text-muted" htmlFor="schedule-cron">
                Cron
              </label>
              <input
                id="schedule-cron"
                value={scheduleCron}
                onChange={(e) => setScheduleCron(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
                placeholder="0 20 * * 1-5"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-muted" htmlFor="schedule-timezone">
                Timezone
              </label>
              <input
                id="schedule-timezone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
                placeholder="UTC"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                if (!accountId) {
                  toast.error("Account ID is required");
                  return;
                }
                createSchedule.mutate();
              }}
              className="rounded-full bg-accent/80 px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-accent"
            >
              Save schedule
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
        <div className="text-sm text-muted">Loading schedules...</div>
      )}

      <Card className="p-4">
        <div className="mb-3 flex items-center justify-between text-sm text-muted">
          <span>Automation rules</span>
          <span className="rounded-full bg-white/5 px-3 py-1 text-[12px] ring-1 ring-white/10">
            {schedules?.length ?? 0} total
          </span>
        </div>
        <DataTable
          data={schedules || []}
          columns={[
            { key: "accountId", header: "Account" },
            { key: "resourceId", header: "Resource" },
            { key: "actionType", header: "Action" },
            { key: "scheduleCron", header: "Cron" },
            { key: "timezone", header: "Timezone" },
            {
              key: "enabled",
              header: "Enabled",
              render: (value) => (
                <span className={value ? "text-emerald-300" : "text-muted"}>
                  {value ? "Yes" : "No"}
                </span>
              ),
            },
            {
              key: "id",
              header: "Actions",
              render: (_, row) => (
                <TableActions>
                  <button className="rounded-full border border-white/10 px-3 py-1.5 text-[12px] text-muted hover:border-accent hover:text-accent">
                    Edit
                  </button>
                  <button
                    onClick={() => deleteSchedule.mutate(row.id as string)}
                    className="rounded-full border border-white/10 px-3 py-1.5 text-[12px] text-muted hover:border-accent hover:text-accent"
                  >
                    Delete
                  </button>
                </TableActions>
              ),
            },
          ]}
          getRowKey={(row) => row.id}
        />
        {!isLoading && (schedules || []).length === 0 && (
          <div className="mt-2 rounded-2xl border border-dashed border-white/10 bg-white/5 px-4 py-6 text-sm text-muted">
            No schedules yet.
          </div>
        )}
      </Card>
    </div>
  );
}
