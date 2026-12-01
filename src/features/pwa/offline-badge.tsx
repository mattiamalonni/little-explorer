"use client";

import { useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/** Nell'header, solo senza connessione: si può continuare a giocare, i progressi partono dopo. */
export function OfflineBadge() {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    // Sul server si presume online: il badge compare solo nel browser.
    () => true,
  );
  if (online) return null;
  return (
    <span className="app-offline" role="status" title="Senza internet: le partite si salvano qui e partono dopo">
      <WifiOff size={16} aria-hidden="true" /> Offline
    </span>
  );
}
