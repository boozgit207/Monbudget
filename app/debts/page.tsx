"use client";

import { useState } from "react";
import { Plus, Trash2, AlertTriangle } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  Legend,
} from "recharts";
import { useApp } from "@/context/AppContext";
import ProgressBar from "@/components/ProgressBar";
import { formatFCFA } from "@/lib/formatters";
import { formatDate, daysUntil } from "@/lib/dateUtils";
import { buildDebtSeries, CHART_COLORS } from "@/lib/chartUtils";

export default function DebtsPage() {
  const { debts, addDebt, deleteDebt, payDebt } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [payment, setPayment] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    name: "",
    creditor: "",
    total: "",
    dueDate: "",
    interestRate: "0",
    emoji: "💳",
  });

  const totalDebt = debts.reduce((s, d) => s + d.remaining, 0);
  const totalPaid = debts.reduce((s, d) => s + (d.total - d.remaining), 0);
  const debtChartData = buildDebtSeries(debts);

  const handleAdd = () => {
    if (!form.name || !form.total || !form.dueDate) return;
    addDebt({
      name: form.name,
      creditor: form.creditor || form.name,
      total: Number(form.total),
      dueDate: form.dueDate,
      interestRate: Number(form.interestRate),
      emoji: form.emoji,
    });
    setForm({
      name: "",
      creditor: "",
      total: "",
      dueDate: "",
      interestRate: "0",
      emoji: "💳",
    });
    setShowForm(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Dettes</h1>
          <p className="text-sm text-gray-400 mt-1">
            Total restant : {formatFCFA(totalDebt)} · Remboursé :{" "}
            {formatFCFA(totalPaid)}
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition"
        >
          <Plus size={16} /> Nouvelle dette
        </button>
      </div>

      {debts.length > 0 && (
        <div className="grid md:grid-cols-2 gap-5 mb-6">
          <div className="bg-[var(--bg-primary)] rounded-xl border border-[var(--border)] p-5">
            <h2 className="font-medium mb-4">Dette restante vs remboursée</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={debtChartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatFCFA(Number(v))} />
                <Legend />
                <Bar dataKey="remaining" name="Restant" fill="#D4537E" stackId="a" radius={[0, 0, 0, 0]} />
                <Bar dataKey="paid" name="Remboursé" fill="#1D9E75" stackId="a" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-[var(--bg-primary)] rounded-xl border border-[var(--border)] p-5">
            <h2 className="font-medium mb-4">Progression par dette (%)</h2>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={debtChartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                <Tooltip formatter={(v) => `${v}%`} />
                <Line
                  type="monotone"
                  dataKey="pct"
                  stroke={CHART_COLORS[0]}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  name="Remboursement"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {showForm && (
        <div className="bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl p-5 mb-5">
          <h2 className="font-medium mb-3">Ajouter une dette</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <input
              placeholder="Emoji"
              value={form.emoji}
              onChange={(e) => setForm({ ...form, emoji: e.target.value })}
              className="border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)]"
            />
            <input
              placeholder="Nom (ex: Prêt auto)"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)]"
            />
            <input
              placeholder="Créditeur"
              value={form.creditor}
              onChange={(e) => setForm({ ...form, creditor: e.target.value })}
              className="border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)]"
            />
            <input
              type="number"
              placeholder="Montant total (FCFA)"
              value={form.total}
              onChange={(e) => setForm({ ...form, total: e.target.value })}
              className="border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)]"
            />
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              className="border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)]"
            />
            <input
              type="number"
              placeholder="Taux intérêt (%)"
              value={form.interestRate}
              onChange={(e) => setForm({ ...form, interestRate: e.target.value })}
              className="border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)]"
            />
          </div>
          <button
            onClick={handleAdd}
            className="mt-3 bg-purple-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-purple-700 transition"
          >
            Enregistrer
          </button>
        </div>
      )}

      {debts.length === 0 ? (
        <p className="text-center py-10 text-gray-400">Aucune dette enregistrée</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {debts.map((debt) => {
            const pct =
              debt.total > 0
                ? Math.min(((debt.total - debt.remaining) / debt.total) * 100, 100)
                : 0;
            const days = daysUntil(debt.dueDate);
            const overdue = days < 0 && debt.remaining > 0;

            return (
              <div
                key={debt.id}
                className="bg-[var(--bg-primary)] rounded-xl border border-[var(--border)] p-5"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-2xl">{debt.emoji}</span>
                  <div className="flex-1">
                    <h3 className="font-semibold">{debt.name}</h3>
                    <p className="text-xs text-gray-400">{debt.creditor}</p>
                  </div>
                  {overdue && (
                    <span className="flex items-center gap-1 text-xs bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 px-2 py-0.5 rounded-full">
                      <AlertTriangle size={12} /> En retard
                    </span>
                  )}
                  {debt.remaining === 0 && (
                    <span className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2 py-0.5 rounded-full">
                      Soldée
                    </span>
                  )}
                  <button
                    onClick={() => deleteDebt(debt.id)}
                    className="text-gray-400 hover:text-red-500 p-1"
                    aria-label="Supprimer"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <p className="text-xs text-gray-400 mb-2">
                  Échéance : {formatDate(debt.dueDate)}
                  {debt.remaining > 0 &&
                    ` · ${days === 0 ? "Aujourd'hui" : days > 0 ? `Dans ${days}j` : `${Math.abs(days)}j de retard`}`}
                  {debt.interestRate > 0 && ` · ${debt.interestRate}% intérêt`}
                </p>

                <p className="text-sm mb-2">
                  {debt.remaining.toLocaleString("fr-FR")} /{" "}
                  {debt.total.toLocaleString("fr-FR")} FCFA · {Math.round(pct)}%
                </p>
                <ProgressBar
                  value={pct}
                  color={overdue ? "#E24B4A" : "#534AB7"}
                />

                {debt.remaining > 0 && (
                  <div className="flex gap-2 mt-3">
                    <input
                      type="number"
                      placeholder="Remboursement (FCFA)"
                      value={payment[debt.id] || ""}
                      onChange={(e) =>
                        setPayment({ ...payment, [debt.id]: e.target.value })
                      }
                      className="flex-1 border border-[var(--border)] rounded-lg px-3 py-1.5 text-sm bg-[var(--bg-primary)]"
                    />
                    <button
                      onClick={() => {
                        payDebt(debt.id, Number(payment[debt.id] || 0));
                        setPayment({ ...payment, [debt.id]: "" });
                      }}
                      className="bg-teal-500 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-teal-600 transition"
                    >
                      Rembourser
                    </button>
                  </div>
                )}

                {debt.payments.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-[var(--border)]">
                    <p className="text-xs font-medium text-gray-400 mb-1">
                      Historique ({debt.payments.length})
                    </p>
                    {debt.payments.slice(-3).map((p, i) => (
                      <p key={i} className="text-xs text-gray-500">
                        {formatDate(p.date)} — {p.amount.toLocaleString("fr-FR")} FCFA
                      </p>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
