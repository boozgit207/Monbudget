"use client";

import { useCallback, useState } from "react";
import { ThemeProvider } from "next-themes";
import { AppProvider } from "@/context/AppContext";
import Sidebar from "@/components/Sidebar";
import MobileHeader from "@/components/MobileHeader";
import PWARegister from "@/components/PWARegister";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AppProvider>
        <PWARegister />
        <PWAInstallPrompt />
        <div className="min-h-screen pb-[env(safe-area-inset-bottom)]">
          <Sidebar mobileOpen={sidebarOpen} onClose={closeSidebar} />
          <div className="md:ml-52 flex flex-col min-h-screen">
            <MobileHeader onMenuClick={() => setSidebarOpen(true)} />
            <main className="flex-1 bg-[var(--bg-secondary)] p-4 md:p-6 overflow-x-hidden">
              {children}
            </main>
          </div>
        </div>
      </AppProvider>
    </ThemeProvider>
  );
}
