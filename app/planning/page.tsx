"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2, Check, Clock } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { useApp } from "@/context/AppContext";
import type { Recurrence } from "@/context/AppContext";
import { formatDate, daysUntil, getLocalDateString, parseLocalDate } from "@/lib/dateUtils";
import { formatFCFA } from "@/lib/formatters";

const TASK_CATEGORIES = [
  { id: "coiffure", label: "Coiffure", emoji: "💇" },
  { id: "sante", label: "Santé", emoji: "🏥" },
  { id: "courses", label: "Courses", emoji: "🛒" },
  { id: "entretien", label: "Entretien", emoji: "🔧" },
  { id: "sport", label: "Sport", emoji: "🏋️" },
  { id: "autre", label: "Autre", emoji: "📌" },
];

const RECURRENCE_LABELS: Record<Recurrence, string> = {
  none: "Une fois",
  weekly: "Hebdomadaire",
  monthly: "Mensuel",
  yearly: "Annuel",
};

export default function PlanningPage() {
  const { scheduledTasks, addScheduledTask, deleteScheduledTask, completeScheduledTask } =
    useApp();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    emoji: "📅",
    category: "coiffure",
    date: getLocalDateString(),
    recurrence: "monthly" as Recurrence,
    amount: "",
    notes: "",
  });

  const sorted = useMemo(
    () =>
      [...scheduledTasks].sort(
        (a, b) => parseLocalDate(a.date).getTime() - parseLocalDate(b.date).getTime()
      ),
    [scheduledTasks]
  );

  const upcoming = sorted.filter((t) => daysUntil(t.date) >= 0);
  const overdue = sorted.filter((t) => daysUntil(t.date) < 0);

  const categoryChart = useMemo(() => {
    const map: Record<string, number> = {};
    scheduledTasks.forEach((t) => {
      map[t.category] = (map[t.category] || 0) + 1;
    });
    return Object.entries(map).map(([cat, count]) => {
      const meta = TASK_CATEGORIES.find((c) => c.id === cat);
      return { name: meta?.label || cat, count, emoji: meta?.emoji || "📌" };
    });
  }, [scheduledTasks]);

  const handleAdd = () => {
    if (!form.title || !form.date) return;
    addScheduledTask({
      title: form.title,
      emoji: form.emoji,
      category: form.category,
      date: form.date,
      recurrence: form.recurrence,
      amount: form.amount ? Number(form.amount) : undefined,
      notes: form.notes || undefined,
    });
    setForm({
      title: "",
      emoji: "📅",
      category: "coiffure",
      date: getLocalDateString(),
      recurrence: "monthly",
      amount: "",
      notes: "",
    });
    setShowForm(false);
  };

  const TaskCard = ({
    task,
    isOverdue,
  }: {
    task: (typeof scheduledTasks)[0];
    isOverdue?: boolean;
  }) => {
    const days = daysUntil(task.date);
    const catMeta = TASK_CATEGORIES.find((c) => c.id === task.category);

    return (
      <div
        className={`bg-[var(--bg-primary)] rounded-xl border p-4 ${
          isOverdue
            ? "border-red-300 dark:border-red-800"
            : "border-[var(--border)]"
        }`}
      >
        <div className="flex items-start gap-3">
          <span className="text-2xl">{task.emoji}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm">{task.title}</h3>
              <span className="text-xs bg-[var(--bg-secondary)] px-2 py-0.5 rounded-full text-gray-500">
                {catMeta?.label || task.category}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              {formatDate(task.date)} · {RECURRENCE_LABELS[task.recurrence]}
              {task.amount ? ` · ${formatFCFA(task.amount)}` : ""}
            </p>
            {task.notes && (
              <p className="text-xs text-gray-500 mt-1">{task.notes}</p>
            )}
            <p
              className={`text-xs mt-1 font-medium ${
                isOverdue ? "text-red-500" : days === 0 ? "text-amber-500" : "text-gray-400"
              }`}
            >
              {isOverdue
                ? `${Math.abs(days)}j de retard`
                : days === 0
                  ? "Aujourd'hui"
                  : `Dans ${days} jour${days > 1 ? "s" : ""}`}
            </p>
          </div>
          <div className="flex gap-1 shrink-0">
            <button
              onClick={() => completeScheduledTask(task.id)}
              className="p-1.5 rounded-lg bg-teal-50 dark:bg-teal-900/20 text-teal-600 hover:bg-teal-100 transition"
              title="Marquer comme fait"
            >
              <Check size={15} />
            </button>
            <button
              onClick={() => deleteScheduledTask(task.id)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 transition"
              aria-label="Supprimer"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Planning</h1>
          <p className="text-sm text-gray-400 mt-1">
            Coiffure, rendez-vous, entretien — planifiez vos dépenses récurrentes
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition"
        >
          <Plus size={16} /> Planifier
        </button>
      </div>

      {categoryChart.length > 0 && (
        <div className="bg-[var(--bg-primary)] rounded-xl border border-[var(--border)] p-5 mb-6">
          <h2 className="font-medium mb-4">Répartition par type d&apos;activité</h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={categoryChart}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" name="Tâches" fill="#534AB7" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {showForm && (
        <div className="bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl p-5 mb-5">
          <h2 className="font-medium mb-3">Nouvelle planification</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <input
              placeholder="Emoji"
              value={form.emoji}
              onChange={(e) => setForm({ ...form, emoji: e.target.value })}
              className="border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)]"
            />
            <input
              placeholder="Titre (ex: Coiffure)"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)] col-span-2"
            />
            <select
              value={form.category}
              onChange={(e) => {
                const cat = TASK_CATEGORIES.find((c) => c.id === e.target.value);
                setForm({
                  ...form,
                  category: e.target.value,
                  emoji: cat?.emoji || form.emoji,
                });
              }}
              className="border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)]"
            >
              {TASK_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji} {c.label}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)]"
            />
            <select
              value={form.recurrence}
              onChange={(e) =>
                setForm({ ...form, recurrence: e.target.value as Recurrence })
              }
              className="border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)]"
            >
              {Object.entries(RECURRENCE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Coût estimé (FCFA)"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)]"
            />
            <input
              placeholder="Notes (optionnel)"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)] col-span-2"
            />
          </div>
          <button
            onClick={handleAdd}
            className="mt-3 bg-purple-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-purple-700 transition"
          >
            Ajouter au planning
          </button>
        </div>
      )}

      {overdue.length > 0 && (
        <section className="mb-6">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-red-500 mb-3">
            <Clock size={16} /> En retard ({overdue.length})
          </h2>
          <div className="grid md:grid-cols-2 gap-3">
            {overdue.map((t) => (
              <TaskCard key={t.id} task={t} isOverdue />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wide">
          À venir ({upcoming.length})
        </h2>
        {upcoming.length === 0 && overdue.length === 0 ? (
          <p className="text-center py-10 text-gray-400">
            Aucune tâche planifiée — ajoutez une coiffure, un RDV médical, etc.
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-3">
            {upcoming.map((t) => (
              <TaskCard key={t.id} task={t} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
