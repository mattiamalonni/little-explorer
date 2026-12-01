"use client";

import { useEffect, useState } from "react";
import { Check, Download, WifiOff } from "lucide-react";
import {
  OFFLINE_READY_KEY as READY_KEY,
  prepareOffline,
  serviceWorkerSupported,
  type PrepareProgress,
} from "@/features/pwa/service-worker";

type State =
  | { kind: "idle" }
  | { kind: "working"; progress: PrepareProgress | null }
  | { kind: "done"; failed: number }
  | { kind: "error" };

function readyDate(): string | null {
  try {
    return window.localStorage.getItem(READY_KEY);
  } catch {
    return null;
  }
}

function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString("it-IT", { day: "numeric", month: "long" });
}

/** Nel pannello dei traguardi: scarica tutto il necessario per giocare senza internet (in auto, in viaggio). */
export function OfflinePrepare() {
  const [available, setAvailable] = useState(false);
  const [preparedOn, setPreparedOn] = useState<string | null>(null);
  const [state, setState] = useState<State>({ kind: "idle" });

  // Il supporto si conosce solo nel browser e il service worker è attivo solo in produzione.
  useEffect(() => {
    let cancelled = false;
    if (!serviceWorkerSupported() || process.env.NODE_ENV !== "production") return;
    void navigator.serviceWorker.getRegistration().then((registration) => {
      if (cancelled || !registration) return;
      setAvailable(true);
      setPreparedOn(readyDate());
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!available) return null;

  async function prepare() {
    setState({ kind: "working", progress: null });
    try {
      const ok = await prepareOffline((progress) => setState({ kind: "working", progress }));
      if (!ok) {
        setState({ kind: "error" });
        return;
      }
      const now = new Date().toISOString();
      try {
        window.localStorage.setItem(READY_KEY, now);
      } catch {
        // Solo la data mostrata: il contenuto è comunque salvato.
      }
      setPreparedOn(now);
      setState({ kind: "done", failed: 0 });
    } catch {
      setState({ kind: "error" });
    }
  }

  const working = state.kind === "working";
  const percent =
    working && state.progress && state.progress.total > 0
      ? Math.min(100, Math.round((state.progress.done / state.progress.total) * 100))
      : 0;

  return (
    <section className="gami-offline" aria-labelledby="gami-offline-title">
      <span className="gami-offline-icon" aria-hidden="true">
        <WifiOff size={20} />
      </span>
      <div className="gami-offline-copy">
        <h3 id="gami-offline-title">Gioca offline</h3>
        <p>
          {preparedOn && !working
            ? `Pronto dal ${formatDay(preparedOn)}: giochi, disegni e voci funzionano anche senza internet.`
            : "Scarica giochi, disegni e voci (circa 10 MB) per giocare in auto o in viaggio. Meglio con il Wi-Fi."}
        </p>
        {working && (
          <div className="gami-offline-progress" role="status" aria-live="polite">
            <span className="gami-offline-bar" style={{ width: `${percent}%` }} />
            <small>Scarico… {percent}%</small>
          </div>
        )}
        {state.kind === "error" && (
          <p className="gami-offline-error" role="status">
            Non è andata: controlla la connessione e riprova.
          </p>
        )}
        {state.kind === "done" && (
          <p className="gami-offline-done" role="status">
            <Check size={14} /> Fatto! Ora puoi giocare anche offline.
          </p>
        )}
      </div>
      <button type="button" className="gami-offline-button" onClick={() => void prepare()} disabled={working}>
        <Download size={16} /> {preparedOn ? "Aggiorna" : "Scarica"}
      </button>
    </section>
  );
}
