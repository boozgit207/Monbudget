"use client";

import { useApp } from "@/context/AppContext";
import type { Transaction } from "@/context/AppContext";
import CategoryBadge from "@/components/CategoryBadge";
import { formatDate } from "@/lib/dateUtils";

interface TransactionItemProps {
  tx: Transaction;
  showDelete?: boolean;
  onDelete?: (id: string) => void;
}

export default function TransactionItem({
  tx,
  showDelete = false,
  onDelete,
}: TransactionItemProps) {
  const { categories } = useApp();
  const cat = categories.find((c) => c.id === tx.category);

  return (
    <div className="flex items-center gap-3 py-3 px-1">
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{tx.description}</p>
        <div className="flex items-center gap-2 mt-0.5">
          {cat && <CategoryBadge category={cat} />}
          <span className="text-xs text-gray-400">{formatDate(tx.date)}</span>
        </div>
      </div>
      <span
        className={`font-semibold text-sm shrink-0 ${
          tx.type === "income" ? "text-teal-400" : "text-pink-400"
        }`}
      >
        {tx.type === "income" ? "+" : "-"}
        {tx.amount.toLocaleString("fr-FR")} FCFA
      </span>
      {showDelete && onDelete && (
        <button
          onClick={() => onDelete(tx.id)}
          className="text-gray-400 hover:text-red-500 transition p-1 shrink-0"
          aria-label="Supprimer"
        >
          ×
        </button>
      )}
    </div>
  );
}
