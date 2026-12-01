import { normalizeProgress, type Progress, type RoundInput, type RoundReward } from "./progress.ts";
import { parseRoundInput } from "./round-input.ts";

/**
 * Le partite non ancora confermate dal server, salvate sul dispositivo (localStorage) per account.
 * Servono offline: chiudere l'app senza connessione non deve far perdere stelle e traguardi.
 *
 * - `progress`: il progresso mostrato, che include già le partite in coda (calcolate dal browser).
 * - `pending`: le partite da inviare. Il server le riconosce per `roundId`, quindi reinviarle è sicuro.
 * - `rewards`: le ultime ricompense assegnate, per non contare due volte una partita ricaricando i risultati.
 */
export type OfflineState = {
  progress: Progress;
  pending: RoundInput[];
  rewards: Record<string, RoundReward>;
};

const PREFIX = "little-explorer:offline:v1:";
export const MAX_REMEMBERED_REWARDS = 40;

export function offlineStorageKey(userId: string): string {
  return `${PREFIX}${userId}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseReward(value: unknown): RoundReward | null {
  if (!isRecord(value)) return null;
  const { roundId, stars, perfect, newBadges, levelBefore, levelAfter, totalStars } = value;
  if (typeof roundId !== "string" || typeof perfect !== "boolean" || !Array.isArray(newBadges)) return null;
  if (![stars, levelBefore, levelAfter, totalStars].every((entry) => typeof entry === "number" && Number.isFinite(entry))) {
    return null;
  }
  return {
    roundId,
    stars: stars as number,
    perfect,
    newBadges: newBadges.filter((badge): badge is string => typeof badge === "string"),
    levelBefore: levelBefore as number,
    levelAfter: levelAfter as number,
    totalStars: totalStars as number,
  };
}

/** Legge uno stato salvato, scartando tutto ciò che non ha la forma attesa. */
export function parseOfflineState(value: unknown): OfflineState | null {
  if (!isRecord(value)) return null;
  const pending = Array.isArray(value.pending)
    ? value.pending.map(parseRoundInput).filter((input): input is RoundInput => input !== null)
    : [];
  const rewards: Record<string, RoundReward> = {};
  if (isRecord(value.rewards)) {
    for (const [roundId, raw] of Object.entries(value.rewards)) {
      const reward = parseReward(raw);
      if (reward && reward.roundId === roundId) rewards[roundId] = reward;
    }
  }
  return { progress: normalizeProgress(value.progress), pending, rewards };
}

/** Tiene solo le ricompense più recenti: bastano per le partite che si possono ancora riaprire. */
export function trimRewards(rewards: ReadonlyMap<string, RoundReward>): Record<string, RoundReward> {
  return Object.fromEntries([...rewards.entries()].slice(-MAX_REMEMBERED_REWARDS));
}

export function readOfflineState(userId: string): OfflineState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(offlineStorageKey(userId));
    return raw ? parseOfflineState(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function writeOfflineState(userId: string, state: OfflineState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(offlineStorageKey(userId), JSON.stringify(state));
  } catch {
    // Spazio pieno o storage bloccato: le partite restano in memoria finché la pagina è aperta.
  }
}

export function clearOfflineState(userId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(offlineStorageKey(userId));
  } catch {
    // Niente da fare: al prossimo accesso lo stato verrà sovrascritto.
  }
}
