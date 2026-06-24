"use client";

import { useMemo, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ComposedChart,
  XAxis,
  YAxis,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { useApp } from "@/context/AppContext";
import { filterByPeriod, groupByDate, getMonthRange, fillDateRange } from "@/lib/dateUtils";
import PeriodFilter from "@/components/PeriodFilter";
import {
  buildDailyBalanceSeries,
  buildCumulativeSeries,
  buildDebtSeries,
  CHART_COLORS,
} from "@/lib/chartUtils";
import { formatFCFA } from "@/lib/formatters";

function ChartCard({
  title,
  children,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-[var(--bg-primary)] rounded-xl border border-[var(--border)] p-5 ${className}`}
    >
      <h2 className="font-medium mb-4">{title}</h2>
      {children}
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return <p className="text-center py-10 text-gray-400">{message}</p>;
}

export default function StatsPage() {
  const { transactions, categories, debts } = useApp();
  const [period, setPeriod] = useState<"day" | "week" | "month" | "all">("month");

  const filtered = useMemo(
    () => filterByPeriod(transactions, period),
    [transactions, period]
  );

  const pieData = useMemo(() => {
    const map: Record<string, number> = {};
    filtered
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return Object.entries(map).map(([catId, value]) => {
      const cat = categories.find((c) => c.id === catId);
      return { name: cat?.name || catId, value, color: cat?.color || "#888" };
    });
  }, [filtered, categories]);

  const lineData = useMemo(() => buildDailyBalanceSeries(filtered), [filtered]);
  const cumulativeData = useMemo(() => buildCumulativeSeries(filtered), [filtered]);

  const dailyExpenses = useMemo(() => {
    if (period !== "month" && period !== "week") return [];
    const { start, end } = getMonthRange();
    const values = groupByDate(filtered.filter((t) => t.type === "expense"));
    return fillDateRange(start, end, values);
  }, [filtered, period]);

  const incomeVsExpenseDaily = useMemo(() => {
    const dates = new Set(filtered.map((t) => t.date));
    return [...dates]
      .sort()
      .map((date) => ({
        date: date.slice(5),
        revenus: filtered
          .filter((t) => t.date === date && t.type === "income")
          .reduce((s, t) => s + t.amount, 0),
        depenses: filtered
          .filter((t) => t.date === date && t.type === "expense")
          .reduce((s, t) => s + t.amount, 0),
      }));
  }, [filtered]);

  const topCategories = useMemo(() => {
    return [...pieData]
      .sort((a, b) => b.value - a.value)
      .slice(0, 5)
      .map((d) => ({ ...d, fill: d.color }));
  }, [pieData]);

  const debtData = useMemo(() => buildDebtSeries(debts), [debts]);

  const tooltipFCFA = (v: unknown) => formatFCFA(Number(v));

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Statistiques</h1>
          <p className="text-sm text-gray-400 mt-1">
            Analyses avancées — tendances, cumuls, répartitions
          </p>
        </div>
        <PeriodFilter period={period} onChange={setPeriod} />
      </div>

      {/* Row 1: Pie + Balance line */}
      <div className="grid md:grid-cols-2 gap-5 mb-5">
        <ChartCard title="Répartition des dépenses">
          {pieData.length === 0 ? (
            <EmptyChart message="Aucune dépense sur cette période" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55}>
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={tooltipFCFA} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Évolution du solde">
          {lineData.length === 0 ? (
            <EmptyChart message="Aucune transaction sur cette période" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={tooltipFCFA} />
                <Line
                  type="monotone"
                  dataKey="solde"
                  stroke="#534AB7"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Row 2: Cumulative area + Composed daily */}
      <div className="grid md:grid-cols-2 gap-5 mb-5">
        <ChartCard title="Cumul revenus vs dépenses">
          {cumulativeData.length === 0 ? (
            <EmptyChart message="Pas de données cumulées" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={cumulativeData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={tooltipFCFA} />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="cumRevenus"
                  name="Revenus cumulés"
                  stroke="#1D9E75"
                  fill="#1D9E75"
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="cumDepenses"
                  name="Dépenses cumulées"
                  stroke="#D4537E"
                  fill="#D4537E"
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Revenus & dépenses journaliers">
          {incomeVsExpenseDaily.length === 0 ? (
            <EmptyChart message="Pas de flux journaliers" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <ComposedChart data={incomeVsExpenseDaily}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={tooltipFCFA} />
                <Legend />
                <Bar dataKey="revenus" name="Revenus" fill="#7F77DD" radius={[2, 2, 0, 0]} />
                <Bar dataKey="depenses" name="Dépenses" fill="#D4537E" radius={[2, 2, 0, 0]} />
                <Line
                  type="monotone"
                  dataKey="revenus"
                  stroke="#1D9E75"
                  strokeWidth={2}
                  dot={false}
                  legendType="none"
                />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Row 3: Daily expenses trend + Top categories bar */}
      <div className="grid md:grid-cols-2 gap-5 mb-5">
        <ChartCard title="Tendance dépenses quotidiennes (mois)">
          {dailyExpenses.length === 0 ? (
            <EmptyChart message="Pas de dépenses ce mois" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={dailyExpenses}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={tooltipFCFA} />
                <Line
                  type="monotone"
                  dataKey="value"
                  name="Dépenses"
                  stroke="#D4537E"
                  strokeWidth={2}
                  dot={{ r: 2 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Top 5 catégories de dépenses">
          {topCategories.length === 0 ? (
            <EmptyChart message="Aucune catégorie" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={topCategories} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11 }} />
                <Tooltip formatter={tooltipFCFA} />
                <Bar dataKey="value" name="Montant" radius={[0, 4, 4, 0]}>
                  {topCategories.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Row 4: Per-transaction scatter-like + Debt if any */}
      <div className="grid md:grid-cols-2 gap-5 mb-5">
        <ChartCard title="Flux par transaction (revenus / dépenses)">
          {lineData.length === 0 ? (
            <EmptyChart message="Pas de flux" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <ComposedChart data={lineData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={tooltipFCFA} />
                <Legend />
                <Bar dataKey="revenus" name="Revenus" fill="#1D9E75" stackId="a" />
                <Bar dataKey="depenses" name="Dépenses" fill="#D4537E" stackId="b" />
                <Line
                  type="monotone"
                  dataKey="solde"
                  name="Solde"
                  stroke={CHART_COLORS[0]}
                  strokeWidth={2}
                  dot={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Dettes — restant vs remboursé">
          {debtData.length === 0 ? (
            <EmptyChart message="Aucune dette enregistrée" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={debtData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={tooltipFCFA} />
                <Legend />
                <Bar dataKey="remaining" name="Restant" fill="#D4537E" stackId="d" />
                <Bar dataKey="paid" name="Remboursé" fill="#1D9E75" stackId="d" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>
    </div>
  );
}
