"use client";

import { useCallback, useEffect, useRef, useState } from "react";

function readStoredRound<TRound>(key: string): TRound | null {
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as TRound) : null;
  } catch {
    return null;
  }
}

function writeStoredRound(key: string, round: unknown) {
  try {
    if (round) window.sessionStorage.setItem(key, JSON.stringify(round));
    else window.sessionStorage.removeItem(key);
  } catch {
    // Spazio pieno o storage bloccato: la partita resta comunque in memoria.
  }
}

/**
 * Stato condiviso di una partita per tutti i mondi.
 * Ogni mondo fornisce solo le proprie funzioni `createRound` e `recordAnswer`:
 * la logica di transizione (inizio, risposta, accumulo) resta identica ovunque.
 *
 * Con `storageKey` la partita è copiata nel sessionStorage della scheda. Offline Next non
 * può caricare la pagina dei risultati in background e la apre con un caricamento completo:
 * senza questa copia la partita appena finita andrebbe persa.
 */
export function useRoundController<TRound, TStartArgs extends unknown[], TAnswerArgs extends unknown[]>(options: {
  create: (previous: TRound | undefined, ...args: TStartArgs) => TRound;
  record: (round: TRound, ...args: TAnswerArgs) => TRound;
  storageKey?: string;
}) {
  const [round, setRound] = useState<TRound | null>(null);
  const createRef = useRef(options.create);
  const recordRef = useRef(options.record);
  const storageKey = options.storageKey ? `little-explorer:round:${options.storageKey}` : null;
  const restored = useRef(false);
  useEffect(() => {
    createRef.current = options.create;
    recordRef.current = options.record;
  });

  // Ripristino dopo il montaggio, non nello stato iniziale: l'HTML del server non conosce la
  // partita e un valore diverso al primo render causerebbe un errore di hydration.
  useEffect(() => {
    if (!storageKey || restored.current) return;
    restored.current = true;
    const stored = readStoredRound<TRound>(storageKey);
    // Sincronizzazione con un sistema esterno (sessionStorage), possibile solo dopo il montaggio.
    // oxlint-disable-next-line react/set-state-in-effect
    if (stored) setRound((current) => current ?? stored);
  }, [storageKey]);

  // Scrive solo quando c'è una partita: al primo render `round` è ancora null mentre il ripristino
  // è in corso, e cancellare qui farebbe perdere la partita se React rimonta l'albero.
  useEffect(() => {
    if (storageKey && round) writeStoredRound(storageKey, round);
  }, [round, storageKey]);

  const start = useCallback((...args: TStartArgs) => {
    setRound((previous) => createRef.current(previous ?? undefined, ...args));
  }, []);

  const answer = useCallback((...args: TAnswerArgs) => {
    setRound((current) => (current ? recordRef.current(current, ...args) : current));
  }, []);

  /** Sostituisce il round corrente con uno derivato (per esempio il ripasso degli errori). */
  const replace = useCallback((derive: (current: TRound) => TRound | null) => {
    setRound((current) => (current ? (derive(current) ?? current) : current));
  }, []);

  return { round, start, answer, replace };
}
