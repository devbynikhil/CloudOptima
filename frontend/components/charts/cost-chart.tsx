"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Card from "@/components/ui/card";

export type CostPoint = {
  date: string;
  amount: number;
};

type Props = {
  data: CostPoint[];
  title?: string;
};

export default function CostChart({ data, title = "Spend" }: Props) {
  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.08em] text-muted/80">
            Trend
          </div>
          <div className="text-lg font-semibold text-slate-50">{title}</div>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-[12px] text-muted ring-1 ring-white/10">
          <span className="h-2 w-2 rounded-full bg-cyan-300" /> USD
        </div>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.6} />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis dataKey="date" stroke="#6b7280" hide />
            <YAxis stroke="#6b7280" width={60} tickFormatter={(v) => `$${v}`} />
            <Tooltip
              contentStyle={{
                background: "#0d111d",
                border: "1px solid #1f2937",
              }}
              labelStyle={{ color: "#e5e7eb" }}
              formatter={(value: number) => `$${value.toFixed(2)}`}
            />
            <Area
              type="monotone"
              dataKey="amount"
              stroke="#22d3ee"
              strokeWidth={2}
              fill="url(#colorSpend)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
