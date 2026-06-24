const PREFIX = "mb_";

const ALL_KEYS = [
  "transactions",
  "budgets",
  "totalBudget",
  "goals",
  "categories",
  "debts",
  "scheduledTasks",
];

export const storage = {
  get: <T>(key: string, fallback: T): T => {
    if (typeof window === "undefined") return fallback;
    try {
      const val = localStorage.getItem(PREFIX + key);
      return val ? (JSON.parse(val) as T) : fallback;
    } catch {
      return fallback;
    }
  },

  set: (key: string, value: unknown) => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch (e) {
      console.warn("Storage error:", e);
    }
  },

  remove: (key: string) => {
    if (typeof window === "undefined") return;
    localStorage.removeItem(PREFIX + key);
  },

  exportAll: () => {
    const data: Record<string, unknown> = {};
    ALL_KEYS.forEach((k) => {
      data[k] = storage.get(k, k === "budgets" ? {} : k === "totalBudget" ? 0 : []);
    });
    data.exportedAt = new Date().toISOString();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `monbudget-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  importAll: (file: File, callback: (success: boolean) => void) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        ALL_KEYS.forEach((k) => {
          if (data[k] !== undefined) storage.set(k, data[k]);
        });
        callback(true);
      } catch {
        callback(false);
      }
    };
    reader.readAsText(file);
  },
};
