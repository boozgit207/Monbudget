"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  CreditCard,
  CalendarDays,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import StatCard from "@/components/StatCard";
import ThemeToggle from "@/components/ThemeToggle";
import TransactionItem from "@/components/TransactionItem";
import { formatFCFA } from "@/lib/formatters";
import { daysUntil, formatDate, parseLocalDate } from "@/lib/dateUtils";
import {
  buildWeeklyCashflow,
  buildDailyBalanceSeries,
  CHART_COLORS,
} from "@/lib/chartUtils";

export default function Dashboard() {
  const { transactions, debts, scheduledTasks } = useApp();

  const { income, expenses, balance, weeklyData } = useMemo(() => {
    const now = new Date();
    const thisMonth = transactions.filter((t) => {
      const d = parseLocalDate(t.date);
      return (
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      );
    });

    const income = thisMonth
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amount, 0);

    const expenses = thisMonth
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amount, 0);

    return {
      income,
      expenses,
      balance: income - expenses,
      weeklyData: buildWeeklyCashflow(transactions),
    };
  }, [transactions]);

  const totalDebt = debts.reduce((s, d) => s + d.remaining, 0);

  const balanceSeries = useMemo(
    () => buildDailyBalanceSeries(transactions).slice(-30),
    [transactions]
  );

  const upcomingTasks = useMemo(
    () =>
      [...scheduledTasks]
        .filter((t) => daysUntil(t.date) >= 0)
        .sort((a, b) => parseLocalDate(a.date).getTime() - parseLocalDate(b.date).getTime())
        .slice(0, 4),
    [scheduledTasks]
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <ThemeToggle />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        <StatCard label="Solde total" value={balance} icon={Wallet} color="purple" />
        <StatCard label="Revenus" value={income} icon={TrendingUp} color="green" />
        <StatCard label="Dépenses" value={expenses} icon={TrendingDown} color="pink" />
        <StatCard label="Épargne" value={income * 0.2} icon={PiggyBank} color="amber" />
        <StatCard label="Dettes restantes" value={totalDebt} icon={CreditCard} color="pink" />
        <StatCard
          label="Tâches à venir"
          value={scheduledTasks.filter((t) => daysUntil(t.date) >= 0).length}
          icon={CalendarDays}
          color="purple"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-5 mb-6">
        <div className="bg-[var(--bg-primary)] rounded-xl p-5 border border-[var(--border)]">
          <h2 className="font-medium mb-4">Revenus vs Dépenses (hebdo)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => formatFCFA(Number(v))} />
              <Legend />
              <Bar dataKey="revenus" name="Revenus" fill="#7F77DD" radius={[4, 4, 0, 0]} />
              <Bar dataKey="depenses" name="Dépenses" fill="#D4537E" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-[var(--bg-primary)] rounded-xl p-5 border border-[var(--border)]">
          <h2 className="font-medium mb-4">Cashflow net hebdomadaire</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => formatFCFA(Number(v))} />
              <Line
                type="monotone"
                dataKey="net"
                name="Net"
                stroke={CHART_COLORS[0]}
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {balanceSeries.length > 0 && (
        <div className="bg-[var(--bg-primary)] rounded-xl p-5 border border-[var(--border)] mb-6">
          <h2 className="font-medium mb-4">Évolution du solde (30 derniers mouvements)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={balanceSeries}>
              <defs>
                <linearGradient id="soldeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#534AB7" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#534AB7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => formatFCFA(Number(v))} />
              <Area
                type="monotone"
                dataKey="solde"
                stroke="#534AB7"
                fill="url(#soldeGrad)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-5 mb-6">
        <div className="bg-[var(--bg-primary)] rounded-xl p-5 border border-[var(--border)]">
          <div className="flex justify-between mb-3">
            <h2 className="font-medium">Dernières transactions</h2>
            <Link href="/transactions" className="text-purple-600 text-sm">
              Voir tout →
            </Link>
          </div>
          {transactions.length === 0 ? (
            <p className="text-center py-6 text-gray-400">
              Aucune transaction pour le moment
            </p>
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {transactions.slice(0, 5).map((tx) => (
                <TransactionItem key={tx.id} tx={tx} />
              ))}
            </div>
          )}
        </div>

        <div className="bg-[var(--bg-primary)] rounded-xl p-5 border border-[var(--border)]">
          <div className="flex justify-between mb-3">
            <h2 className="font-medium">Prochaines tâches</h2>
            <Link href="/planning" className="text-purple-600 text-sm">
              Planning →
            </Link>
          </div>
          {upcomingTasks.length === 0 ? (
            <p className="text-center py-6 text-gray-400">
              Rien de planifié — coiffure, RDV, etc.
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingTasks.map((t) => {
                const days = daysUntil(t.date);
                return (
                  <div
                    key={t.id}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-[var(--bg-secondary)]"
                  >
                    <span className="text-xl">{t.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{t.title}</p>
                      <p className="text-xs text-gray-400">
                        {formatDate(t.date)} ·{" "}
                        {days === 0 ? "Aujourd'hui" : `Dans ${days}j`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
