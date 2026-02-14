"use client";

import { useQuery } from "@tanstack/react-query";
import Card from "@/components/ui/card";
import { DataTable, TableActions } from "@/components/ui/table";
import api from "@/lib/api-client";
import type { Resource } from "@/lib/types";

export default function ResourcesPage() {
  const { data: resources } = useQuery({
    queryKey: ["resources"],
    queryFn: async () => {
      const res = await api.get<{ items: Resource[] }>("/resources");
      return res.data.items;
    },
  });

  const { data: idle } = useQuery({
    queryKey: ["resources", "idle"],
    queryFn: async () => {
      const res = await api.get<{ items: Resource[] }>("/resources/idle");
      return res.data.items;
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm uppercase tracking-[0.1em] text-muted">
            Inventory
          </div>
          <div className="text-2xl font-semibold">Resources</div>
          <p className="text-sm text-muted">
            Inventory across accounts with idle highlights.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-[12px] text-muted ring-1 ring-white/10">
          <span className="h-2 w-2 rounded-full bg-amber-300" />
          Idle candidates surfaced
        </div>
      </div>
      <Card className="p-4">
        <div className="mb-3 flex items-center justify-between text-sm text-muted">
          <span>All resources</span>
          <span className="rounded-full bg-white/5 px-3 py-1 text-[12px] ring-1 ring-white/10">
            {resources?.length ?? 0} items
          </span>
        </div>
        <DataTable
          data={resources || []}
          columns={[
            { key: "resourceId", header: "Resource" },
            { key: "resourceType", header: "Type" },
            { key: "region", header: "Region" },
            { key: "state", header: "State" },
            {
              key: "estimatedCost",
              header: "Est. cost",
              render: (value) =>
                value ? `$${(value as number).toFixed(0)}` : "-",
            },
            {
              key: "tags",
              header: "Tags",
              render: (value) => (value ? JSON.stringify(value) : "-"),
            },
            {
              key: "actions",
              header: "Actions",
              render: () => (
                <TableActions>
                  <button className="rounded-full border border-white/10 px-3 py-1.5 text-[12px] text-muted hover:border-accent hover:text-accent">
                    Stop
                  </button>
                  <button className="rounded-full border border-white/10 px-3 py-1.5 text-[12px] text-muted hover:border-accent hover:text-accent">
                    Start
                  </button>
                </TableActions>
              ),
            },
          ]}
          getRowKey={(row) => (row as any).id}
        />
      </Card>

      <Card className="p-4">
        <div className="mb-3 flex items-center justify-between text-sm text-muted">
          <span>Idle candidates</span>
          <span className="rounded-full bg-white/5 px-3 py-1 text-[12px] ring-1 ring-white/10">
            {idle?.length ?? 0} items
          </span>
        </div>
        <DataTable
          data={idle || []}
          columns={[
            { key: "resourceId", header: "Resource" },
            { key: "resourceType", header: "Type" },
            { key: "region", header: "Region" },
            { key: "state", header: "State" },
            {
              key: "estimatedCost",
              header: "Est. cost",
              render: (value) =>
                value ? `$${(value as number).toFixed(0)}` : "-",
            },
          ]}
          getRowKey={(row) => (row as any).id}
        />
      </Card>
    </div>
  );
}
