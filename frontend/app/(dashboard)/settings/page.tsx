"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Card from "@/components/ui/card";
import api from "@/lib/api-client";
import type { UserProfile } from "@/lib/types";
import toast from "react-hot-toast";

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const res = await api.get<UserProfile>("/profile");
      return res.data;
    },
  });

  useEffect(() => {
    if (profile) {
      setName(profile.name || "");
      setEmail(profile.email);
    }
  }, [profile]);

  const updateProfile = useMutation({
    mutationFn: async () => api.put("/profile", { name }),
    onSuccess: () => {
      toast.success("Profile updated");
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: () => toast.error("Failed to update profile"),
  });

  return (
    <div className="space-y-5">
      <div>
        <div className="text-sm uppercase tracking-[0.1em] text-muted">
          Workspace
        </div>
        <div className="text-2xl font-semibold">Settings</div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="space-y-4 p-5">
          <div className="text-sm font-semibold text-slate-50">Profile</div>
          <div className="grid gap-3 text-sm text-muted">
            <div className="space-y-1">
              <label className="text-sm" htmlFor="settings-name">
                Name
              </label>
              <input
                id="settings-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
                placeholder="Your name"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm" htmlFor="settings-email">
                Email
              </label>
              <input
                id="settings-email"
                value={email}
                readOnly
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-muted"
              />
            </div>
            <button
              onClick={() => updateProfile.mutate()}
              className="mt-2 inline-flex w-fit items-center rounded-full bg-accent/80 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-accent"
            >
              Save changes
            </button>
          </div>
        </Card>
        <Card className="space-y-4 p-5">
          <div className="text-sm font-semibold text-slate-50">
            Notifications
          </div>
          <div className="grid gap-3 text-sm text-muted">
            <div className="space-y-1">
              <label className="text-sm" htmlFor="settings-slack">
                Slack webhook (placeholder)
              </label>
              <input
                id="settings-slack"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
                placeholder="https://hooks.slack.com/..."
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm" htmlFor="settings-alert-email">
                Email alerts (placeholder)
              </label>
              <input
                id="settings-alert-email"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:border-accent focus:outline-none"
                placeholder="alerts@example.com"
              />
            </div>
            <button className="mt-2 inline-flex w-fit items-center rounded-full border border-white/10 px-4 py-2 text-sm text-muted hover:border-accent hover:text-accent">
              Test alert
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
