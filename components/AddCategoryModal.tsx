"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useApp } from "@/context/AppContext";

const COLORS = [
  "#534AB7",
  "#D4537E",
  "#1D9E75",
  "#EF9F27",
  "#185FA5",
  "#E24B4A",
  "#3B6D11",
  "#854F0B",
];

const ICONS = ["🛒", "🚗", "🎬", "💊", "⚡", "🏠", "✈️", "🎁", "📚", "🏋️", "🍕", "💼"];

interface AddCategoryModalProps {
  onClose: () => void;
}

export default function AddCategoryModal({ onClose }: AddCategoryModalProps) {
  const { addCategory } = useApp();
  const [form, setForm] = useState({
    name: "",
    color: COLORS[0],
    icon: ICONS[0],
  });

  const handleSubmit = () => {
    if (!form.name.trim()) return;
    addCategory(form);
    onClose();
  };

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[var(--bg-primary)] rounded-2xl p-6 w-full max-w-sm shadow-xl z-50 border border-[var(--border)]">
          <div className="flex justify-between items-center mb-4">
            <Dialog.Title className="font-semibold text-lg">
              Nouvelle catégorie
            </Dialog.Title>
            <Dialog.Close asChild>
              <button aria-label="Fermer">
                <X size={20} />
              </button>
            </Dialog.Close>
          </div>

          <label className="block text-sm font-medium mb-1">Nom</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Ex: Sport, Cadeaux..."
            className="w-full border border-[var(--border)] rounded-lg px-3 py-2 mb-4 text-sm bg-[var(--bg-primary)]"
          />

          <label className="block text-sm font-medium mb-2">Icône</label>
          <div className="flex flex-wrap gap-2 mb-4">
            {ICONS.map((icon) => (
              <button
                key={icon}
                onClick={() => setForm({ ...form, icon })}
                className={`text-xl p-1.5 rounded-lg border-2 transition ${
                  form.icon === icon
                    ? "border-purple-600 bg-purple-50 dark:bg-purple-900/20"
                    : "border-transparent hover:border-gray-300"
                }`}
              >
                {icon}
              </button>
            ))}
          </div>

          <label className="block text-sm font-medium mb-2">Couleur</label>
          <div className="flex gap-2 mb-5">
            {COLORS.map((color) => (
              <button
                key={color}
                onClick={() => setForm({ ...form, color })}
                style={{ background: color }}
                className={`w-7 h-7 rounded-full border-2 transition ${
                  form.color === color
                    ? "border-white scale-110"
                    : "border-transparent"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2 mb-4 p-3 bg-[var(--bg-secondary)] rounded-lg">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
              style={{ background: form.color + "22" }}
            >
              {form.icon}
            </div>
            <span className="font-medium">{form.name || "Aperçu"}</span>
          </div>

          <button
            onClick={handleSubmit}
            className="w-full bg-purple-600 text-white py-2.5 rounded-lg font-medium hover:bg-purple-700 transition"
          >
            Créer la catégorie
          </button>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
