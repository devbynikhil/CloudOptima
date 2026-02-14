import Card from "@/components/ui/card";
import { ButtonHTMLAttributes } from "react";

export type RecommendationCardProps = {
  title: string;
  description: string;
  potentialSavings?: string;
  status?: string;
  onApply?: () => void;
  onDismiss?: () => void;
};

export default function RecommendationCard({
  title,
  description,
  potentialSavings,
  status,
  onApply,
  onDismiss,
}: RecommendationCardProps) {
  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[13px] uppercase tracking-[0.08em] text-muted/80">
            Insight
          </div>
          <div className="text-base font-semibold text-slate-50">{title}</div>
        </div>
        {potentialSavings && (
          <div className="rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent ring-1 ring-accent/40">
            {potentialSavings}
          </div>
        )}
      </div>
      <div className="text-sm text-muted/90">{description}</div>
      <div className="flex flex-wrap items-center gap-2">
        {status && <Badge>{status}</Badge>}
        {onApply && <ActionButton onClick={onApply}>Apply</ActionButton>}
        {onDismiss && (
          <ActionButton variant="secondary" onClick={onDismiss}>
            Dismiss
          </ActionButton>
        )}
      </div>
    </Card>
  );
}

type ActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
};

function ActionButton({
  variant = "primary",
  className,
  ...props
}: ActionButtonProps) {
  const base =
    "rounded-full px-3.5 py-1.5 text-[12px] font-semibold border transition shadow-[0_10px_30px_-18px_rgba(34,211,238,0.5)]";
  const variants =
    variant === "primary"
      ? "bg-accent/15 text-accent border-accent/40 hover:bg-accent/25"
      : "border-white/10 text-muted hover:border-accent hover:text-accent";
  return (
    <button className={`${base} ${variants} ${className ?? ""}`} {...props} />
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] uppercase tracking-[0.08em] text-muted">
      {children}
    </span>
  );
}
