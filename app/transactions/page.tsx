"use client";

import { useState, useMemo } from "react";
import { Trash2, Plus } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { filterByPeriod } from "@/lib/dateUtils";
import { formatDate } from "@/lib/dateUtils";
import PeriodFilter from "@/components/PeriodFilter";
import AddTransactionModal from "@/components/AddTransactionModal";
import CategoryBadge from "@/components/CategoryBadge";

export default function TransactionsPage() {
  const { transactions, categories, deleteTransaction } = useApp();
  const [period, setPeriod] = useState<"day" | "week" | "month" | "all">("month");
  const [catFilter, setCatFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);

  const filtered = useMemo(() => {
    let list = filterByPeriod(transactions, period);
    if (catFilter !== "all") list = list.filter((t) => t.category === catFilter);
    if (typeFilter !== "all") list = list.filter((t) => t.type === typeFilter);
    return list;
  }, [transactions, period, catFilter, typeFilter]);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Transactions</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition"
        >
          <Plus size={16} /> Ajouter
        </button>
      </div>

      <div className="flex flex-wrap gap-3 mb-5">
        <PeriodFilter period={period} onChange={setPeriod} />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="border border-[var(--border)] rounded-lg px-3 py-1.5 text-sm bg-[var(--bg-primary)] text-[var(--text-primary)]"
        >
          <option value="all">Tous les types</option>
          <option value="income">Revenus</option>
          <option value="expense">Dépenses</option>
        </select>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="border border-[var(--border)] rounded-lg px-3 py-1.5 text-sm bg-[var(--bg-primary)] text-[var(--text-primary)]"
        >
          <option value="all">Toutes catégories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-[var(--bg-primary)] rounded-xl border border-[var(--border)] divide-y divide-[var(--border)]">
        {filtered.length === 0 ? (
          <p className="text-center py-10 text-gray-400">Aucune transaction</p>
        ) : (
          filtered.map((tx) => {
            const cat = categories.find((c) => c.id === tx.category);
            return (
              <div
                key={tx.id}
                className="flex items-center gap-3 p-4 hover:bg-[var(--bg-secondary)]"
              >
                <div className="flex-1">
                  <p className="font-medium text-sm">{tx.description}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    {cat && <CategoryBadge category={cat} />}
                    <span className="text-xs text-gray-400">
                      {formatDate(tx.date)}
                    </span>
                  </div>
                </div>
                <span
                  className={`font-semibold ${
                    tx.type === "income" ? "text-teal-400" : "text-pink-400"
                  }`}
                >
                  {tx.type === "income" ? "+" : "-"}
                  {tx.amount.toLocaleString("fr-FR")} FCFA
                </span>
                <button
                  onClick={() => deleteTransaction(tx.id)}
                  className="text-gray-400 hover:text-red-500 transition p-1"
                  aria-label="Supprimer"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            );
          })
        )}
      </div>

      {showModal && (
        <AddTransactionModal onClose={() => setShowModal(false)} />
      )}
    </div>
  );
}
