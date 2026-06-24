"use client";

import { ThemeProvider } from "next-themes";
import { AppProvider } from "@/context/AppContext";
import Sidebar from "@/components/Sidebar";
import PWARegister from "@/components/PWARegister";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AppProvider>
        <PWARegister />
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 bg-[var(--bg-secondary)] p-6 overflow-x-hidden">
            {children}
          </main>
        </div>
      </AppProvider>
    </ThemeProvider>
  );
}
