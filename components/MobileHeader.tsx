"use client";

import { Menu } from "lucide-react";

interface MobileHeaderProps {
  onMenuClick: () => void;
}

export default function MobileHeader({ onMenuClick }: MobileHeaderProps) {
  return (
    <header className="md:hidden sticky top-0 z-20 flex items-center gap-3 px-4 py-3 bg-[var(--bg-primary)] border-b border-[var(--border)]">
      <button
        onClick={onMenuClick}
        aria-label="Ouvrir le menu"
        className="p-2 -ml-2 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
      >
        <Menu size={22} />
      </button>
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 bg-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-xs">
          M
        </div>
        <span className="font-semibold text-[var(--text-primary)]">
          MonBudget
        </span>
      </div>
    </header>
  );
}
