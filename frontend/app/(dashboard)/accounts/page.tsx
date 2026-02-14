"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Card from "@/components/ui/card";
import { DataTable, TableActions } from "@/components/ui/table";
import { Plus, RefreshCw } from "lucide-react";
import api from "@/lib/api-client";
import type { Account } from "@/lib/types";
import toast from "react-hot-toast";

export default function AccountsPage() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [provider, setProvider] = useState("aws");
  const [name, setName] = useState("");
  const [accessKey, setAccessKey] = useState("");
  const [secretKey, setSecretKey] = useState("");

  const { data: accounts } = useQuery({
    queryKey: ["accounts"],
    queryFn: async () => {
      const res = await api.get<Account[]>("/accounts");
      return res.data;
    },
  });

  const createAccount = useMutation({
    mutationFn: async () => {
      await api.post("/accounts", {
        provider,
        name,
        credentials: { accessKey, secretKey },
      });
    },
    onSuccess: () => {
      toast.success("Account added");
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      setFormOpen(false);
      setAccessKey("");
      setSecretKey("");
      setName("");
    },
    onError: () => toast.error("Failed to add account"),
  });

  const syncAccount = useMutation({
    mutationFn: async (id: string) => api.post(`/accounts/${id}/sync`),
    onSuccess: () => toast.success("Sync queued"),
    onError: () => toast.error("Sync failed"),
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm uppercase tracking-[0.1em] text-muted">
            Connections
          </div>
          <div className="text-2xl font-semibold">Accounts</div>
          <p className="text-sm text-muted">
            Connect and manage cloud accounts.
          </p>
        </div>
        <button
          onClick={() => setFormOpen((v) => !v)}
          className="flex items-center gap-2 rounded-full border border-accent/40 bg-accent/20 px-4 py-2 text-sm font-semibold text-accent transition hover:bg-accent/30"
        >
          <Plus className="h-4 w-4" /> {formOpen ? "Close form" : "Add account"}
        </button>
      </div>

      {formOpen && (
        <Card className="space-y-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-slate-50">
                New account
              </div>
              <p className="text-sm text-muted">
                Credentials are encrypted at rest.
              </p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm text-muted" htmlFor="account-provider">
                Provider
              </label>
              <select
                id="account-provider"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
              >
                <option value="aws">AWS</option>
                <option value="azure">Azure</option>
                <option value="gcp">GCP</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm text-muted" htmlFor="account-name">
                Name
              </label>
              <input
                id="account-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
                placeholder="Prod"
              />
            </div>
            <div className="space-y-2">
              <label
                className="text-sm text-muted"
                htmlFor="account-access-key"
              >
                Access key
              </label>
              <input
                id="account-access-key"
                value={accessKey}
                onChange={(e) => setAccessKey(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
                placeholder="AKIA..."
              />
            </div>
            <div className="space-y-2">
              <label
                className="text-sm text-muted"
                htmlFor="account-secret-key"
              >
                Secret key
              </label>
              <input
                id="account-secret-key"
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
                placeholder="••••••••"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => createAccount.mutate()}
              className="rounded-full bg-accent/80 px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-accent"
            >
              Save account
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

      <Card className="p-4">
        <div className="mb-3 flex items-center justify-between text-sm text-muted">
          <span>Connected accounts</span>
          <span className="rounded-full bg-white/5 px-3 py-1 text-[12px] text-muted ring-1 ring-white/10">
            {accounts?.length ?? 0} total
          </span>
        </div>
        <DataTable
          data={accounts || []}
          columns={[
            { key: "name", header: "Name" },
            { key: "provider", header: "Provider" },
            {
              key: "lastSync",
              header: "Last sync",
              render: (value) =>
                value ? new Date(value as string).toLocaleString() : "-",
            },
            {
              key: "isActive",
              header: "Status",
              render: (value) => (
                <span className={value ? "text-emerald-300" : "text-muted"}>
                  {value ? "Active" : "Paused"}
                </span>
              ),
            },
            {
              key: "id",
              header: "Actions",
              render: (_, row) => (
                <TableActions>
                  <button
                    onClick={() => syncAccount.mutate(row.id as string)}
                    className="flex items-center gap-1 rounded-full border border-white/10 px-3 py-1.5 text-[12px] text-muted transition hover:border-accent hover:text-accent"
                  >
                    <RefreshCw className="h-3 w-3" /> Sync
                  </button>
                </TableActions>
              ),
            },
          ]}
          getRowKey={(row) => row.id}
        />
      </Card>
    </div>
  );
}
