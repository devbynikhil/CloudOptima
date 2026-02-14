import React from "react";
import { clsx } from "clsx";

type CardProps = React.HTMLAttributes<HTMLDivElement> & { muted?: boolean };

export default function Card({ className, muted, ...props }: CardProps) {
  return (
    <div
      className={clsx(
        "relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-[0_25px_90px_-55px_rgba(14,165,233,0.55)] ring-1 ring-white/5 backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-[0_30px_120px_-70px_rgba(34,211,238,0.75)]",
        muted && "bg-slate-900/70",
        className,
      )}
      {...props}
    />
  );
}
