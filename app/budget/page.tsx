"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useApp } from "@/context/AppContext";
import ProgressBar from "@/components/ProgressBar";
import AddCategoryModal from "@/components/AddCategoryModal";

export default function BudgetPage() {
  const { categories, budgets, transactions, setBudget } = useApp();
  const [editing, setEditing] = useState<string | null>(null);
  const [newBudget, setNewBudget] = useState("");
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  const now = new Date();
  const monthTx = transactions.filter((t) => {
    const d = new Date(t.date);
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

      <div className="grid gap-4">
        {categories
          .filter((c) => c.id !== "income")
          .map((cat) => {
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
                        value={newBudget}
                        onChange={(e) => setNewBudget(e.target.value)}
                        className="border border-[var(--border)] rounded px-2 py-1 w-32 text-sm bg-[var(--bg-primary)]"
                        placeholder="Montant FCFA"
                      />
                      <button
                        onClick={() => {
                          setBudget(cat.id, Number(newBudget));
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
                        setNewBudget(budget ? String(budget) : "");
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
