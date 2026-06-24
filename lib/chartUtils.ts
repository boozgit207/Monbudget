import type { Transaction, Debt } from "@/context/AppContext";
import { parseLocalDate } from "@/lib/dateUtils";

export function buildDailyBalanceSeries(transactions: Transaction[]) {
  const sorted = [...transactions].sort(
    (a, b) => parseLocalDate(a.date).getTime() - parseLocalDate(b.date).getTime()
  );
  return sorted.reduce<
    { date: string; solde: number; revenus: number; depenses: number }[]
  >((acc, t) => {
    const prev = acc.length > 0 ? acc[acc.length - 1].solde : 0;
    const revenus = t.type === "income" ? t.amount : 0;
    const depenses = t.type === "expense" ? t.amount : 0;
    acc.push({
      date: t.date.slice(5),
      solde: prev + revenus - depenses,
      revenus,
      depenses,
    });
    return acc;
  }, []);
}

export function buildCumulativeSeries(transactions: Transaction[]) {
  const sorted = [...transactions].sort(
    (a, b) => parseLocalDate(a.date).getTime() - parseLocalDate(b.date).getTime()
  );
  return sorted.reduce<
    { date: string; cumRevenus: number; cumDepenses: number }[]
  >((acc, t) => {
    const prevRev = acc.length > 0 ? acc[acc.length - 1].cumRevenus : 0;
    const prevExp = acc.length > 0 ? acc[acc.length - 1].cumDepenses : 0;
    acc.push({
      date: t.date.slice(5),
      cumRevenus: prevRev + (t.type === "income" ? t.amount : 0),
      cumDepenses: prevExp + (t.type === "expense" ? t.amount : 0),
    });
    return acc;
  }, []);
}

export function buildCategoryTrend(
  transactions: Transaction[],
  categoryId: string
) {
  const filtered = transactions
    .filter((t) => t.category === categoryId && t.type === "expense")
    .sort((a, b) => parseLocalDate(a.date).getTime() - parseLocalDate(b.date).getTime());

  return filtered.reduce<{ date: string; montant: number }[]>((acc, t) => {
    const prev = acc.length > 0 ? acc[acc.length - 1].montant : 0;
    acc.push({ date: t.date.slice(5), montant: prev + t.amount });
    return acc;
  }, []);
}

export function buildDebtSeries(debts: Debt[]) {
  return debts.map((d) => ({
    name: d.name.length > 12 ? d.name.slice(0, 12) + "…" : d.name,
    total: d.total,
    remaining: d.remaining,
    paid: d.total - d.remaining,
    pct: d.total > 0 ? Math.round(((d.total - d.remaining) / d.total) * 100) : 0,
  }));
}

export function buildWeeklyCashflow(transactions: Transaction[]) {
  const weeks = [1, 2, 3, 4, 5];
  const now = new Date();
  const thisMonth = transactions.filter((t) => {
    const d = parseLocalDate(t.date);
    return (
      d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    );
  });

  return weeks.map((week) => {
    const getWeek = (dateStr: string) =>
      Math.ceil(parseLocalDate(dateStr).getDate() / 7);
    const rev = thisMonth
      .filter((t) => t.type === "income" && getWeek(t.date) === week)
      .reduce((s, t) => s + t.amount, 0);
    const exp = thisMonth
      .filter((t) => t.type === "expense" && getWeek(t.date) === week)
      .reduce((s, t) => s + t.amount, 0);
    return { name: `S${week}`, revenus: rev, depenses: exp, net: rev - exp };
  });
}

export const CHART_COLORS = [
  "#534AB7",
  "#7F77DD",
  "#D4537E",
  "#1D9E75",
  "#EF9F27",
  "#185FA5",
  "#E24B4A",
  "#3B6D11",
];

export const CHART_TOOLTIP = {
  formatter: (v: number | string | undefined) =>
    Number(v).toLocaleString("fr-FR") + " FCFA",
};
