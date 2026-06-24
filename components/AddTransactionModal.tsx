"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import type { TransactionType } from "@/context/AppContext";
import { getLocalDateString } from "@/lib/dateUtils";

interface AddTransactionModalProps {
  onClose: () => void;
}

export default function AddTransactionModal({
  onClose,
}: AddTransactionModalProps) {
  const { categories, addTransaction } = useApp();
  const [form, setForm] = useState({
    description: "",
    amount: "",
    type: "expense" as TransactionType,
    category: "",
    date: getLocalDateString(),
  });

  const availableCategories = categories.filter((c) =>
    form.type === "income" ? c.id === "income" : c.id !== "income"
  );

  const handleSubmit = () => {
    if (!form.description.trim() || !form.amount || !form.category) return;
    addTransaction({
      description: form.description.trim(),
      amount: Number(form.amount),
      type: form.type,
      category: form.category,
      date: form.date,
    });
    onClose();
  };

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[var(--bg-primary)] rounded-2xl p-6 w-full max-w-md shadow-xl z-50 border border-[var(--border)]">
          <div className="flex justify-between items-center mb-4">
            <Dialog.Title className="font-semibold text-lg">
              Nouvelle transaction
            </Dialog.Title>
            <Dialog.Close asChild>
              <button aria-label="Fermer">
                <X size={20} />
              </button>
            </Dialog.Close>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">
                Description
              </label>
              <input
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Ex: Courses, Salaire..."
                className="w-full border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Montant</label>
              <input
                type="number"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="Montant en FCFA"
                className="w-full border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Type</label>
              <select
                value={form.type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    type: e.target.value as TransactionType,
                    category: "",
                  })
                }
                className="w-full border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)]"
              >
                <option value="expense">Dépense</option>
                <option value="income">Revenu</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Catégorie
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
                className="w-full border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)]"
              >
                <option value="">Sélectionner...</option>
                {availableCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full border border-[var(--border)] rounded-lg px-3 py-2 text-sm bg-[var(--bg-primary)]"
              />
            </div>
          </div>

          <button
            onClick={handleSubmit}
            className="w-full mt-5 bg-purple-600 text-white py-2.5 rounded-lg font-medium hover:bg-purple-700 transition"
          >
            Ajouter la transaction
          </button>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
