import Card from "@/components/ui/card";

export type BudgetCardProps = {
  name: string;
  amount: number;
  spent: number;
};

export default function BudgetCard({ name, amount, spent }: BudgetCardProps) {
  const progress = Math.min(100, Math.round((spent / amount) * 100));
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.08em] text-muted/80">
            Budget
          </div>
          <div className="text-base font-semibold text-slate-50">{name}</div>
        </div>
        <div className="text-right text-sm text-muted">
          <div className="text-lg font-semibold text-slate-50">
            ${spent.toFixed(0)}
          </div>
          <div className="text-[12px]">of ${amount.toFixed(0)}</div>
        </div>
      </div>
      <progress
        value={progress}
        max={100}
        className="mt-3 block h-2 w-full overflow-hidden rounded-full bg-slate-800"
        aria-label={`${progress}% of budget used`}
      />
      <div className="mt-2 flex items-center justify-between text-xs text-muted">
        <span>{progress}% used</span>
        <span>{Math.max(0, amount - spent).toFixed(0)} remaining</span>
      </div>
    </Card>
  );
}
