"use client";

import { useEffect } from "react";

export default function PWARegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker.register("/sw.js").catch((err) => {
      if (process.env.NODE_ENV === "development") {
        console.warn("Service worker registration failed:", err);
      }
    });
  }, []);

  return null;
}
