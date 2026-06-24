"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  LayoutDashboard,
  ArrowLeftRight,
  PieChart,
  PiggyBank,
  BarChart2,
  Download,
  Upload,
  CreditCard,
  CalendarDays,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

const NAV = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/transactions", icon: ArrowLeftRight, label: "Transactions" },
  { href: "/budget", icon: PieChart, label: "Budget" },
  { href: "/savings", icon: PiggyBank, label: "Épargne" },
  { href: "/debts", icon: CreditCard, label: "Dettes" },
  { href: "/planning", icon: CalendarDays, label: "Planning" },
  { href: "/stats", icon: BarChart2, label: "Statistiques" },
];

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const path = usePathname();
  const { exportData, importData } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    onClose();
  }, [path, onClose]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const success = await importData(file);
    if (!success) alert("Erreur lors de l'import du fichier JSON.");
    e.target.value = "";
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-52 bg-[var(--bg-primary)] border-r border-[var(--border)] flex flex-col p-3 transition-transform duration-200 ease-in-out md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-2 py-4 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
              M
            </div>
            <span className="font-semibold text-[var(--text-primary)]">
              MonBudget
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Fermer le menu"
            className="md:hidden p-1.5 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto">
          {NAV.map(({ href, icon: Icon, label }) => {
            const active = path === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors font-medium ${
                  active
                    ? "bg-purple-50 dark:bg-purple-900/30 text-purple-600"
                    : "text-gray-500 hover:bg-[var(--bg-secondary)]"
                }`}
              >
                <Icon size={17} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 pt-3 border-t border-[var(--border)] pb-[env(safe-area-inset-bottom)]">
          <button
            onClick={exportData}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-[var(--bg-secondary)] w-full transition-colors"
          >
            <Download size={17} />
            Exporter
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-[var(--bg-secondary)] w-full transition-colors"
          >
            <Upload size={17} />
            Importer
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleImport}
          />
        </div>
      </aside>
    </>
  );
}
