"use client";

import type { Period } from "@/lib/dateUtils";

interface PeriodFilterProps {
  period: Period;
  onChange: (period: Period) => void;
}

export default function PeriodFilter({ period, onChange }: PeriodFilterProps) {
  const options: { value: Period; label: string }[] = [
    { value: "day", label: "Aujourd'hui" },
    { value: "week", label: "Cette semaine" },
    { value: "month", label: "Ce mois" },
    { value: "all", label: "Tout" },
  ];

  return (
    <div className="flex gap-2 bg-[var(--bg-secondary)] p-1 rounded-lg">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
            period === opt.value
              ? "bg-purple-600 text-white shadow-sm"
              : "text-gray-500 hover:bg-[var(--bg-primary)]"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
