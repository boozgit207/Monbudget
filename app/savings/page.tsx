"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useApp } from "@/context/AppContext";
import ProgressBar from "@/components/ProgressBar";

export default function SavingsPage() {
  const { goals, addGoal, contributeToGoal } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", target: "", emoji: "🎯" });
  const [contribution, setContribution] = useState<Record<string, string>>({});

  const handleAddGoal = () => {
    if (!form.name || !form.target) return;
    addGoal({
      name: form.name,
      target: Number(form.target),
      emoji: form.emoji,
    });
    setForm({ name: "", target: "", emoji: "🎯" });
    setShowForm(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Objectifs d&apos;épargne</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition"
        >
          <Plus size={16} /> Nouvel objectif
        </button>
      </div>

      {showForm && (
        <div className="bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl p-5 mb-5">
          <h2 className="font-medium mb-3">Créer un objectif</h2>
          <div className="grid grid-cols-3 gap-3">
            <input
              placeholder="Emoji (ex: ✈️)"
              value={form.emoji}
              onChange={(e) => setForm({ ...form, emoji: e.target.value })}
              className="border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)]"
            />
            <input
              placeholder="Nom (ex: Vacances)"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)]"
            />
            <input
              type="number"
              placeholder="Montant cible (FCFA)"
              value={form.target}
              onChange={(e) => setForm({ ...form, target: e.target.value })}
              className="border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)]"
            />
          </div>
          <button
            onClick={handleAddGoal}
            className="mt-3 bg-purple-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-purple-700 transition"
          >
            Créer l&apos;objectif
          </button>
        </div>
      )}

      {goals.length === 0 ? (
        <p className="text-center py-10 text-gray-400">
          Aucun objectif d&apos;épargne pour le moment
        </p>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {goals.map((goal) => {
            const pct = Math.min((goal.saved / goal.target) * 100, 100);
            return (
              <div
                key={goal.id}
                className="bg-[var(--bg-primary)] rounded-xl border border-[var(--border)] p-5"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-2xl">{goal.emoji}</span>
                  <h3 className="font-semibold">{goal.name}</h3>
                  {pct >= 100 && (
                    <span className="ml-auto text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2 py-0.5 rounded-full">
                      Atteint !
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-400 mb-3">
                  {goal.saved.toLocaleString("fr-FR")} /{" "}
                  {goal.target.toLocaleString("fr-FR")} FCFA · {Math.round(pct)}%
                </p>
                <ProgressBar value={pct} color="#534AB7" />
                <div className="flex gap-2 mt-3">
                  <input
                    type="number"
                    placeholder="Ajouter (FCFA)"
                    value={contribution[goal.id] || ""}
                    onChange={(e) =>
                      setContribution({
                        ...contribution,
                        [goal.id]: e.target.value,
                      })
                    }
                    className="flex-1 border border-[var(--border)] rounded-lg px-3 py-1.5 text-sm bg-[var(--bg-primary)]"
                  />
                  <button
                    onClick={() => {
                      contributeToGoal(
                        goal.id,
                        Number(contribution[goal.id] || 0)
                      );
                      setContribution({ ...contribution, [goal.id]: "" });
                    }}
                    className="bg-purple-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-purple-700 transition"
                  >
                    + Ajouter
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
