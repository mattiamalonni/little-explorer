import { WORLDS, type World } from "./progress.ts";

export type GameSetting = {
  /** Voci scelte per il gioco. `null` significa tutte quelle disponibili. */
  selected: string[] | null;
  roundLength: number;
  /** La scelta singola del gioco: il limite dei numeri in Little Math, il livello dell'orologio. */
  limit: number | null;
};

export type GameSettings = Record<string, GameSetting>;

/** Il numero massimo di domande di una partita. */
export const MAX_ROUND_LENGTH = 20;
export const DEFAULT_ROUND_LENGTH = 6;
/** Nel DB `[]` storicamente significa "non impostato": serve un segnaposto per "Nessuno". */
export const EXPLICIT_NONE_SELECTION = "__none__";
export const DEFAULT_MATH_LIMITS = [10, 20, 100] as const;
/** I livelli di difficoltà dell'orologio (in punto, mezza, quarti). */
export const TIME_LEVEL_VALUES = [1, 2, 3] as const;
/** Le catene di Little Math: del 2, del 3 e tutte e due (23). */
export const MATH_CHAIN_VALUES = [2, 3, 23] as const;
const LIMIT_VALUES: readonly number[] = [...DEFAULT_MATH_LIMITS, ...TIME_LEVEL_VALUES, ...MATH_CHAIN_VALUES];

const MAX_SELECTED = 500;

export function settingKey(world: World, gameId: string): string {
  return `${world}:${gameId}`;
}

export function selectionToRecord(selected: string[] | null): string[] {
  if (selected === null) return [];
  if (selected.length === 0) return [EXPLICIT_NONE_SELECTION];
  return [...selected];
}

export function selectionFromRecord(selected: readonly string[]): string[] | null {
  if (selected.length === 0) return null;
  if (selected.length === 1 && selected[0] === EXPLICIT_NONE_SELECTION) return [];
  return [...selected];
}

export function createDefaultGameSetting(): GameSetting {
  return {
    selected: null,
    roundLength: DEFAULT_ROUND_LENGTH,
    limit: null,
  };
}

function normalizeSelected(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  const selected = Array.from(
    new Set(
      value
        .filter((entry): entry is string => typeof entry === "string")
        .map((entry) => entry.trim())
        .filter((entry) => entry.length > 0 && entry.length <= 80),
    ),
  ).slice(0, MAX_SELECTED);
  // `null` significa "non impostato, seleziona tutto"; `[]` è la scelta esplicita "Nessuno".
  return selected;
}

function normalizeRoundLength(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return DEFAULT_ROUND_LENGTH;
  return Math.min(MAX_ROUND_LENGTH, Math.max(1, Math.floor(value)));
}

function normalizeLimit(value: unknown): number | null {
  return typeof value === "number" && LIMIT_VALUES.includes(value) ? value : null;
}

export function normalizeGameSetting(value: unknown): GameSetting {
  if (typeof value !== "object" || value === null) return createDefaultGameSetting();
  const record = value as Record<string, unknown>;
  return {
    selected: normalizeSelected(record.selected),
    roundLength: normalizeRoundLength(record.roundLength),
    limit: normalizeLimit(record.limit),
  };
}

export function normalizeGameSettings(value: unknown): GameSettings {
  if (typeof value !== "object" || value === null) return {};
  const settings: GameSettings = {};
  for (const [key, setting] of Object.entries(value as Record<string, unknown>)) {
    const separator = key.indexOf(":");
    if (separator <= 0) continue;
    const world = key.slice(0, separator) as World;
    const gameId = key.slice(separator + 1);
    if (!WORLDS.includes(world) || !/^[a-z0-9-]{1,40}$/.test(gameId)) continue;
    settings[key] = normalizeGameSetting(setting);
  }
  return settings;
}

export function settingFor(settings: GameSettings, world: World, gameId: string): GameSetting {
  return settings[settingKey(world, gameId)] ?? createDefaultGameSetting();
}
