"use client";

import { useState } from "react";
import { clsx } from "clsx";

const presets = [
  { label: "7d", value: 7 },
  { label: "30d", value: 30 },
  { label: "MTD", value: 0 },
];

type Props = {
  onChange?: (days: number) => void;
};

export default function DateRangePicker({ onChange }: Props) {
  const [active, setActive] = useState(30);

  const handleSelect = (days: number) => {
    setActive(days);
    onChange?.(days);
  };

  return (
    <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-1 py-1 shadow-[0_12px_40px_-32px_rgba(34,211,238,0.6)]">
      {presets.map((preset) => (
        <button
          key={preset.value}
          onClick={() => handleSelect(preset.value)}
          className={clsx(
            "rounded-full px-3.5 py-1.5 text-[12px] font-semibold",
            active === preset.value
              ? "bg-accent/15 text-accent ring-1 ring-accent/50"
              : "text-muted hover:text-accent",
          )}
        >
          {preset.label}
        </button>
      ))}
    </div>
  );
}
