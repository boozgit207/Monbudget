import type { LucideIcon } from "lucide-react";

const COLOR_MAP = {
  purple: { bg: "bg-purple-50 dark:bg-purple-900/20", text: "text-purple-600" },
  green: { bg: "bg-teal-50 dark:bg-teal-900/20", text: "text-teal-500" },
  pink: { bg: "bg-pink-50 dark:bg-pink-900/20", text: "text-pink-500" },
  amber: { bg: "bg-amber-50 dark:bg-amber-900/20", text: "text-amber-500" },
};

type ColorKey = keyof typeof COLOR_MAP;

interface StatCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  color?: ColorKey;
}

export default function StatCard({
  label,
  value,
  icon: Icon,
  color = "purple",
}: StatCardProps) {
  const c = COLOR_MAP[color];

  return (
    <div className="bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-400 font-medium uppercase tracking-wide">
          {label}
        </span>
        <div className={`${c.bg} ${c.text} p-1.5 rounded-lg`}>
          <Icon size={16} />
        </div>
      </div>
      <p className="text-xl font-semibold text-[var(--text-primary)]">
        {value.toLocaleString("fr-FR")}
        <span className="text-sm font-normal text-gray-400 ml-1">FCFA</span>
      </p>
    </div>
  );
}
