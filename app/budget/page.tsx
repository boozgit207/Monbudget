"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useApp } from "@/context/AppContext";
import ProgressBar from "@/components/ProgressBar";
import AddCategoryModal from "@/components/AddCategoryModal";
import { parseLocalDate } from "@/lib/dateUtils";

export default function BudgetPage() {
  const { categories, budgets, totalBudget, transactions, setBudget, setTotalBudget } =
    useApp();
  const [editing, setEditing] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [editingTotal, setEditingTotal] = useState(false);
  const [totalInput, setTotalInput] = useState("");
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  const now = new Date();
  const monthTx = transactions.filter((t) => {
    const d = parseLocalDate(t.date);
    return (
      t.type === "expense" &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear()
    );
  });

  const spentByCat: Record<string, number> = {};
  monthTx.forEach((t) => {
    spentByCat[t.category] = (spentByCat[t.category] || 0) + t.amount;
  });

  const expenseCategories = categories.filter((c) => c.id !== "income");

  const allocated = useMemo(
    () =>
      expenseCategories.reduce((sum, cat) => sum + (budgets[cat.id] || 0), 0),
    [expenseCategories, budgets]
  );

  const remaining = totalBudget - allocated;
  const allocationPct =
    totalBudget > 0 ? Math.min((allocated / totalBudget) * 100, 100) : 0;
  const overAllocated = totalBudget > 0 && allocated > totalBudget;

  const monthlyIncome = useMemo(() => {
    const thisMonth = transactions.filter((t) => {
      const d = parseLocalDate(t.date);
      return (
        t.type === "income" &&
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      );
    });
    return thisMonth.reduce((s, t) => s + t.amount, 0);
  }, [transactions, now]);

  const handleSaveTotal = () => {
    setTotalBudget(Number(totalInput));
    setEditingTotal(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Budget mensuel</h1>
        <button
          onClick={() => setShowCategoryModal(true)}
          className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition text-sm"
        >
          <Plus size={16} /> Nouvelle catégorie
        </button>
      </div>

      <div className="bg-[var(--bg-primary)] rounded-xl border border-[var(--border)] p-5 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <h2 className="font-medium">Budget initial du mois</h2>
          {editingTotal ? (
            <div className="flex gap-2">
              <input
                type="number"
                value={totalInput}
                onChange={(e) => setTotalInput(e.target.value)}
                className="border border-[var(--border)] rounded-lg px-3 py-2 w-40 text-sm bg-[var(--bg-primary)]"
                placeholder="Montant FCFA"
              />
              <button
                onClick={handleSaveTotal}
                className="text-sm bg-purple-600 text-white px-4 py-2 rounded-lg"
              >
                OK
              </button>
              <button
                onClick={() => setEditingTotal(false)}
                className="text-sm text-gray-500 px-2"
              >
                Annuler
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg font-semibold text-purple-600">
                {totalBudget.toLocaleString("fr-FR")} FCFA
              </span>
              <button
                onClick={() => {
                  setTotalInput(totalBudget ? String(totalBudget) : "");
                  setEditingTotal(true);
                }}
                className="text-sm text-purple-600 hover:underline"
              >
                {totalBudget ? "Modifier" : "Définir"}
              </button>
              {monthlyIncome > 0 && (
                <button
                  onClick={() => setTotalBudget(monthlyIncome)}
                  className="text-xs text-gray-500 hover:text-purple-600 underline"
                >
                  Utiliser revenus du mois ({monthlyIncome.toLocaleString("fr-FR")} FCFA)
                </button>
              )}
            </div>
          )}
        </div>

        {totalBudget > 0 && (
          <>
            <div className="flex flex-wrap gap-4 text-sm mb-3">
              <span>
                Alloué :{" "}
                <strong className={overAllocated ? "text-red-500" : ""}>
                  {allocated.toLocaleString("fr-FR")} FCFA
                </strong>
              </span>
              <span>
                Reste :{" "}
                <strong className={remaining < 0 ? "text-red-500" : "text-teal-600"}>
                  {remaining.toLocaleString("fr-FR")} FCFA
                </strong>
              </span>
            </div>
            <ProgressBar
              value={allocationPct}
              color={overAllocated ? "#E24B4A" : "#534AB7"}
            />
            {overAllocated && (
              <p className="text-xs text-red-500 mt-2">
                Les catégories dépassent le budget initial de{" "}
                {Math.abs(remaining).toLocaleString("fr-FR")} FCFA
              </p>
            )}
          </>
        )}
      </div>

      <div className="grid gap-4">
        {expenseCategories.map((cat) => {
          const spent = spentByCat[cat.id] || 0;
          const budget = budgets[cat.id] || 0;
          const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
          const over = budget > 0 && spent > budget;

          return (
            <div
              key={cat.id}
              className="bg-[var(--bg-primary)] rounded-xl border border-[var(--border)] p-5"
            >
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ background: cat.color }}
                  />
                  <span className="font-medium">{cat.name}</span>
                  {over && (
                    <span className="text-xs bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 px-2 py-0.5 rounded-full">
                      Dépassé !
                    </span>
                  )}
                </div>
                {editing === cat.id ? (
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={editValues[cat.id] ?? ""}
                      onChange={(e) =>
                        setEditValues((prev) => ({
                          ...prev,
                          [cat.id]: e.target.value,
                        }))
                      }
                      className="border border-[var(--border)] rounded px-2 py-1 w-32 text-sm bg-[var(--bg-primary)]"
                      placeholder="Montant FCFA"
                    />
                    <button
                      onClick={() => {
                        setBudget(cat.id, Number(editValues[cat.id] || 0));
                        setEditing(null);
                      }}
                      className="text-sm bg-purple-600 text-white px-3 py-1 rounded"
                    >
                      OK
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setEditing(cat.id);
                      setEditValues((prev) => ({
                        ...prev,
                        [cat.id]: budget ? String(budget) : "",
                      }));
                    }}
                    className="text-sm text-purple-600 hover:underline"
                  >
                    {budget ? "Modifier" : "Définir budget"}
                  </button>
                )}
              </div>
              <ProgressBar value={pct} color={over ? "#E24B4A" : cat.color} />
              <div className="flex justify-between text-xs text-gray-400 mt-1.5">
                <span>{spent.toLocaleString("fr-FR")} FCFA dépensés</span>
                <span>
                  Budget : {budget.toLocaleString("fr-FR")} FCFA
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {showCategoryModal && (
        <AddCategoryModal onClose={() => setShowCategoryModal(false)} />
      )}
    </div>
  );
}
