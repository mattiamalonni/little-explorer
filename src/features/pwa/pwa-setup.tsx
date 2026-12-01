"use client";

import { useEffect } from "react";
import { registerServiceWorker } from "@/features/pwa/service-worker";

/** Registra il service worker al primo caricamento. Non mostra nulla. */
export function PwaSetup() {
  useEffect(() => {
    registerServiceWorker().catch((error: unknown) => {
      console.warn("Service worker non registrato", error);
    });
  }, []);
  return null;
}
