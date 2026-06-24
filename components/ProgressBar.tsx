interface ProgressBarProps {
  value: number;
  color?: string;
}

export default function ProgressBar({
  value,
  color = "#534AB7",
}: ProgressBarProps) {
  return (
    <div className="w-full h-2.5 rounded-full bg-[var(--bg-secondary)]">
      <div
        className="h-2.5 rounded-full transition-all duration-500"
        style={{ width: `${value}%`, background: color }}
      />
    </div>
  );
}
