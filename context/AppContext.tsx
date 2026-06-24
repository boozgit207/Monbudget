"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { storage } from "@/lib/storage";
import { addRecurrence, getLocalDateString } from "@/lib/dateUtils";

export type TransactionType = "income" | "expense";
export type Recurrence = "none" | "weekly" | "monthly" | "yearly";

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  saved: number;
  emoji: string;
}

export interface Debt {
  id: string;
  name: string;
  creditor: string;
  total: number;
  remaining: number;
  dueDate: string;
  interestRate: number;
  emoji: string;
  payments: { date: string; amount: number }[];
}

export interface ScheduledTask {
  id: string;
  title: string;
  emoji: string;
  category: string;
  date: string;
  recurrence: Recurrence;
  amount?: number;
  notes?: string;
}

export type BudgetMap = Record<string, number>;

export interface AppData {
  transactions: Transaction[];
  budgets: BudgetMap;
  goals: Goal[];
  categories: Category[];
  debts: Debt[];
  scheduledTasks: ScheduledTask[];
}

interface AppContextValue extends AppData {
  totalBudget: number;
  addTransaction: (tx: Omit<Transaction, "id">) => void;
  deleteTransaction: (id: string) => void;
  addCategory: (cat: Omit<Category, "id">) => void;
  setBudget: (catId: string, amount: number) => void;
  setTotalBudget: (amount: number) => void;
  addGoal: (goal: Omit<Goal, "id" | "saved">) => void;
  contributeToGoal: (goalId: string, amount: number) => void;
  addDebt: (debt: Omit<Debt, "id" | "remaining" | "payments">) => void;
  deleteDebt: (id: string) => void;
  payDebt: (id: string, amount: number) => void;
  addScheduledTask: (task: Omit<ScheduledTask, "id">) => void;
  deleteScheduledTask: (id: string) => void;
  completeScheduledTask: (id: string) => void;
  exportData: () => void;
  importData: (file: File) => Promise<boolean>;
}

const DEFAULT_CATEGORIES: Category[] = [
  { id: "food", name: "Alimentation", color: "#534AB7", icon: "ShoppingCart" },
  { id: "transport", name: "Transport", color: "#EF9F27", icon: "Car" },
  { id: "leisure", name: "Loisirs", color: "#D4537E", icon: "Tv" },
  { id: "health", name: "Santé", color: "#1D9E75", icon: "Heart" },
  { id: "bills", name: "Factures", color: "#185FA5", icon: "Zap" },
  { id: "income", name: "Revenu", color: "#3B6D11", icon: "Briefcase" },
];


const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<BudgetMap>({});
  const [totalBudget, setTotalBudgetState] = useState(0);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [scheduledTasks, setScheduledTasks] = useState<ScheduledTask[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setTransactions(storage.get("transactions", []));
      setBudgets(storage.get("budgets", {}));
      setTotalBudgetState(storage.get("totalBudget", 0));
      setGoals(storage.get("goals", []));
      setCategories(storage.get("categories", DEFAULT_CATEGORIES));
      setDebts(storage.get("debts", []));
      setScheduledTasks(storage.get("scheduledTasks", []));
      setLoaded(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    storage.set("transactions", transactions);
  }, [transactions, loaded]);

  useEffect(() => {
    if (!loaded) return;
    storage.set("budgets", budgets);
  }, [budgets, loaded]);

  useEffect(() => {
    if (!loaded) return;
    storage.set("totalBudget", totalBudget);
  }, [totalBudget, loaded]);

  useEffect(() => {
    if (!loaded) return;
    storage.set("goals", goals);
  }, [goals, loaded]);

  useEffect(() => {
    if (!loaded) return;
    storage.set("categories", categories);
  }, [categories, loaded]);

  useEffect(() => {
    if (!loaded) return;
    storage.set("debts", debts);
  }, [debts, loaded]);

  useEffect(() => {
    if (!loaded) return;
    storage.set("scheduledTasks", scheduledTasks);
  }, [scheduledTasks, loaded]);

  const addTransaction = useCallback((tx: Omit<Transaction, "id">) => {
    setTransactions((prev) => [
      {
        ...tx,
        id: Date.now().toString(),
        date: tx.date || getLocalDateString(),
      },
      ...prev,
    ]);
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addCategory = useCallback((cat: Omit<Category, "id">) => {
    const newCat: Category = { ...cat, id: Date.now().toString() };
    setCategories((prev) => [...prev, newCat]);
  }, []);

  const setBudget = useCallback((catId: string, amount: number) => {
    setBudgets((prev) => ({ ...prev, [catId]: Number(amount) }));
  }, []);

  const setTotalBudget = useCallback((amount: number) => {
    setTotalBudgetState(Number(amount));
  }, []);

  const addGoal = useCallback((goal: Omit<Goal, "id" | "saved">) => {
    setGoals((prev) => [
      ...prev,
      { ...goal, id: Date.now().toString(), saved: 0 },
    ]);
  }, []);

  const contributeToGoal = useCallback((goalId: string, amount: number) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId ? { ...g, saved: g.saved + Number(amount) } : g
      )
    );
  }, []);

  const addDebt = useCallback(
    (debt: Omit<Debt, "id" | "remaining" | "payments">) => {
      setDebts((prev) => [
        ...prev,
        {
          ...debt,
          id: Date.now().toString(),
          remaining: debt.total,
          payments: [],
        },
      ]);
    },
    []
  );

  const deleteDebt = useCallback((id: string) => {
    setDebts((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const payDebt = useCallback((id: string, amount: number) => {
    const today = getLocalDateString();
    setDebts((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const paid = Math.min(Number(amount), d.remaining);
        return {
          ...d,
          remaining: d.remaining - paid,
          payments: [...d.payments, { date: today, amount: paid }],
        };
      })
    );
  }, []);

  const addScheduledTask = useCallback((task: Omit<ScheduledTask, "id">) => {
    setScheduledTasks((prev) => [
      ...prev,
      { ...task, id: Date.now().toString() },
    ]);
  }, []);

  const deleteScheduledTask = useCallback((id: string) => {
    setScheduledTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const completeScheduledTask = useCallback((id: string) => {
    setScheduledTasks((prev) =>
      prev.flatMap((t) => {
        if (t.id !== id) return [t];
        if (t.recurrence === "none") return [];
        return [{ ...t, date: addRecurrence(t.date, t.recurrence) }];
      })
    );
  }, []);

  const reloadFromStorage = useCallback(() => {
    setTransactions(storage.get("transactions", []));
    setBudgets(storage.get("budgets", {}));
    setTotalBudgetState(storage.get("totalBudget", 0));
    setGoals(storage.get("goals", []));
    setCategories(storage.get("categories", DEFAULT_CATEGORIES));
    setDebts(storage.get("debts", []));
    setScheduledTasks(storage.get("scheduledTasks", []));
  }, []);

  const exportData = useCallback(() => {
    storage.exportAll();
  }, []);

  const importData = useCallback(
    (file: File): Promise<boolean> => {
      return new Promise((resolve) => {
        storage.importAll(file, (success) => {
          if (success) reloadFromStorage();
          resolve(success);
        });
      });
    },
    [reloadFromStorage]
  );

  return (
    <AppContext.Provider
      value={{
        transactions,
        budgets,
        totalBudget,
        goals,
        categories,
        debts,
        scheduledTasks,
        addTransaction,
        deleteTransaction,
        addCategory,
        setBudget,
        setTotalBudget,
        addGoal,
        contributeToGoal,
        addDebt,
        deleteDebt,
        payDebt,
        addScheduledTask,
        deleteScheduledTask,
        completeScheduledTask,
        exportData,
        importData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
