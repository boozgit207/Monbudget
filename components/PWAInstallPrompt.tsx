"use client";

import { useEffect, useState } from "react";
import { Download, X, Share } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIOS() {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}

export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIOSHint, setShowIOSHint] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;

    const dismissedKey = "mb_pwa_install_dismissed";
    if (localStorage.getItem(dismissedKey) === "1") {
      setDismissed(true);
      return;
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    if (isIOS()) {
      setShowIOSHint(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setDismissed(true);
    setShowIOSHint(false);
    setDeferredPrompt(null);
    localStorage.setItem("mb_pwa_install_dismissed", "1");
  };

  if (isStandalone() || dismissed) return null;

  if (deferredPrompt) {
    return (
      <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-sm z-50 bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl shadow-lg p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center text-white font-bold shrink-0">
            M
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm">Installer MonBudget</p>
            <p className="text-xs text-gray-500 mt-0.5">
              Accédez à votre budget depuis l&apos;écran d&apos;accueil
            </p>
            <div className="flex gap-2 mt-3">
              <button
                onClick={handleInstall}
                className="flex items-center gap-1.5 bg-purple-600 text-white text-sm px-3 py-1.5 rounded-lg hover:bg-purple-700 transition"
              >
                <Download size={14} />
                Installer
              </button>
              <button
                onClick={handleDismiss}
                className="text-sm text-gray-500 px-2 py-1.5"
              >
                Plus tard
              </button>
            </div>
          </div>
          <button onClick={handleDismiss} aria-label="Fermer">
            <X size={18} className="text-gray-400" />
          </button>
        </div>
      </div>
    );
  }

  if (showIOSHint) {
    return (
      <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-sm z-50 bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl shadow-lg p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="flex items-start gap-3">
          <Share size={20} className="text-purple-600 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm">Installer sur iPhone</p>
            <p className="text-xs text-gray-500 mt-0.5">
              Appuyez sur{" "}
              <strong>Partager</strong> puis{" "}
              <strong>Sur l&apos;écran d&apos;accueil</strong>
            </p>
            <button
              onClick={handleDismiss}
              className="text-sm text-gray-500 mt-2"
            >
              Compris
            </button>
          </div>
          <button onClick={handleDismiss} aria-label="Fermer">
            <X size={18} className="text-gray-400" />
          </button>
        </div>
      </div>
    );
  }

  return null;
}
