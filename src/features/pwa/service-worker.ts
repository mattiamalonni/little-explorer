"use client";

/**
 * Registrazione e messaggi del service worker (public/sw.js).
 * Solo in produzione: in sviluppo la cache servirebbe JS vecchio a ogni modifica, quindi lì
 * un eventuale service worker rimasto da una build precedente viene tolto.
 */

const ENABLED = process.env.NODE_ENV === "production";

export function serviceWorkerSupported(): boolean {
  return typeof navigator !== "undefined" && "serviceWorker" in navigator;
}

export async function registerServiceWorker(): Promise<void> {
  if (!serviceWorkerSupported()) return;
  if (!ENABLED) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map((registration) => registration.unregister()));
    return;
  }
  await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
}

export type PrepareProgress = { done: number; total: number; failed: number; finished?: boolean; error?: boolean };

async function activeWorker(): Promise<ServiceWorker | null> {
  if (!serviceWorkerSupported() || !ENABLED) return null;
  const registration = await navigator.serviceWorker.ready;
  return registration.active;
}

/** Scarica pagine, illustrazioni e audio per giocare senza internet. */
export async function prepareOffline(onProgress: (progress: PrepareProgress) => void): Promise<boolean> {
  const worker = await activeWorker();
  if (!worker) return false;
  const response = await fetch("/offline-assets", { cache: "no-store" });
  if (!response.ok) return false;
  const { pages, assets } = (await response.json()) as { pages: string[]; assets: string[] };

  return new Promise((resolve) => {
    const channel = new MessageChannel();
    channel.port1.onmessage = (event: MessageEvent<PrepareProgress>) => {
      onProgress(event.data);
      if (event.data.finished) {
        channel.port1.close();
        resolve(!event.data.error);
      }
    };
    worker.postMessage({ type: "prepare-offline", pages, assets }, [channel.port2]);
  });
}

/** Quando è stato preparato il gioco offline (mostrato nel pannello dei traguardi). */
export const OFFLINE_READY_KEY = "little-explorer:offline-ready";

/** All'uscita dall'account: le pagine salvate contengono nome e progressi, non devono restare sul dispositivo. */
export async function clearOfflinePages(): Promise<void> {
  try {
    // Senza pagine salvate il gioco offline va preparato di nuovo.
    window.localStorage.removeItem(OFFLINE_READY_KEY);
  } catch {
    // Storage bloccato: al massimo il pannello mostrerà una data vecchia.
  }
  const worker = await activeWorker().catch(() => null);
  if (!worker) return;
  await new Promise<void>((resolve) => {
    const channel = new MessageChannel();
    const timeout = setTimeout(resolve, 2000);
    channel.port1.onmessage = () => {
      clearTimeout(timeout);
      resolve();
    };
    worker.postMessage({ type: "clear-pages" }, [channel.port2]);
  });
}
