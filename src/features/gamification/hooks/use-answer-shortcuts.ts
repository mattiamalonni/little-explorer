"use client";

import { useEffect } from "react";

/**
 * Tasti 1–9: scelgono la risposta con quel numero (le opzioni mostrano già il numero in alto a sinistra).
 * Le risposte sono i `button.answer-option` della pagina, nell'ordine in cui compaiono.
 * Invio per "Avanti" funziona già da solo: dopo la risposta il focus passa a quel pulsante.
 */
export function useAnswerShortcuts() {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (!/^[1-9]$/.test(event.key)) return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      // Con il pannello dei traguardi aperto i tasti non devono toccare la partita sotto.
      if (document.querySelector("[aria-modal='true']")) return;

      const options = document.querySelectorAll<HTMLButtonElement>("main button.answer-option");
      const option = options[Number(event.key) - 1];
      if (!option || option.disabled) return;
      event.preventDefault();
      option.click();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);
}
