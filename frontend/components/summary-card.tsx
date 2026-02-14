import Card from "@/components/ui/card";

export type SummaryCardProps = {
  title: string;
  value: string;
  helper?: string;
};

export default function SummaryCard({
  title,
  value,
  helper,
}: SummaryCardProps) {
  return (
    <Card className="relative overflow-hidden p-5">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(34,211,238,0.14),transparent_38%),radial-gradient(circle_at_90%_0%,rgba(59,130,246,0.12),transparent_32%)]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-cyan-400/60 via-blue-500/50 to-transparent" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <div className="text-[12px] uppercase tracking-[0.12em] text-muted/80">
            {title}
          </div>
          <div className="mt-3 text-3xl font-semibold text-slate-50">
            {value}
          </div>
          {helper && (
            <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-[12px] text-muted ring-1 ring-border/60">
              <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_0_4px_rgba(34,211,238,0.08)]" />
              {helper}
            </div>
          )}
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/15 ring-1 ring-accent/30">
          <div className="h-4 w-4 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 shadow-[0_0_0_6px_rgba(34,211,238,0.08)]" />
        </div>
      </div>
    </Card>
  );
}
