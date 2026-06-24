import type { Transaction } from "@/context/AppContext";

export type Period = "day" | "week" | "month" | "all";

export function getLocalDateString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function filterByPeriod(
  transactions: Transaction[],
  period: Period
): Transaction[] {
  const now = new Date();

  return transactions.filter((t) => {
    const d = parseLocalDate(t.date);

    switch (period) {
      case "day":
        return d.toDateString() === now.toDateString();
      case "week": {
        const startOfWeek = new Date(now);
        const day = now.getDay() || 7;
        startOfWeek.setDate(now.getDate() - day + 1);
        startOfWeek.setHours(0, 0, 0, 0);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);
        return d >= startOfWeek && d <= endOfWeek;
      }
      case "month":
        return (
          d.getMonth() === now.getMonth() &&
          d.getFullYear() === now.getFullYear()
        );
      default:
        return true;
    }
  });
}

export function formatDate(dateStr: string): string {
  return parseLocalDate(dateStr).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function daysUntil(dateStr: string): number {
  const target = parseLocalDate(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function addRecurrence(dateStr: string, recurrence: string): string {
  const d = parseLocalDate(dateStr);
  switch (recurrence) {
    case "weekly":
      d.setDate(d.getDate() + 7);
      break;
    case "monthly":
      d.setMonth(d.getMonth() + 1);
      break;
    case "yearly":
      d.setFullYear(d.getFullYear() + 1);
      break;
    default:
      return dateStr;
  }
  return getLocalDateString(d);
}

export function groupByDate(
  transactions: Transaction[],
  type?: "income" | "expense"
): Record<string, number> {
  const map: Record<string, number> = {};
  transactions
    .filter((t) => !type || t.type === type)
    .forEach((t) => {
      map[t.date] = (map[t.date] || 0) + t.amount;
    });
  return map;
}

export function fillDateRange(
  start: string,
  end: string,
  values: Record<string, number>
): { date: string; value: number }[] {
  const result: { date: string; value: number }[] = [];
  const cur = parseLocalDate(start);
  const endDate = parseLocalDate(end);
  while (cur <= endDate) {
    const key = getLocalDateString(cur);
    result.push({ date: key.slice(5), value: values[key] || 0 });
    cur.setDate(cur.getDate() + 1);
  }
  return result;
}

export function getMonthRange(): { start: string; end: string } {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    start: getLocalDateString(start),
    end: getLocalDateString(end),
  };
}
