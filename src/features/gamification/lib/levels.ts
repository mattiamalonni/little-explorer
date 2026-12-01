/** I tre livelli di difficoltà con cui si filtrano le voci nella schermata pre-gioco. */
export type Level = "facile" | "medio" | "difficile";

export const LEVEL_IDS: readonly Level[] = ["facile", "medio", "difficile"];

/** Etichette al femminile: le voci sono parole, bandiere, sillabe. */
export const LEVEL_OPTIONS: readonly { id: Level; label: string }[] = [
  { id: "facile", label: "Facili" },
  { id: "medio", label: "Medie" },
  { id: "difficile", label: "Difficili" },
];

/**
 * Divide le voci in tre fasce di pari grandezza in base a un punteggio di difficoltà
 * (più alto = più difficile). A parità di punteggio conta l'ordine delle voci.
 */
export function levelsByScore<T>(items: readonly T[], score: (item: T) => number): Level[] {
  const order = items
    .map((item, index) => ({ index, value: score(item) }))
    .sort((a, b) => a.value - b.value || a.index - b.index);
  const levels: Level[] = Array.from({ length: items.length }, () => "medio");
  order.forEach(({ index }, rank) => {
    levels[index] = LEVEL_IDS[Math.min(2, Math.floor((rank * 3) / items.length))];
  });
  return levels;
}

/** Come `levelsByScore`, ma restituisce una mappa id → livello. */
export function levelMap<T>(items: readonly T[], id: (item: T) => string, score: (item: T) => number): Map<string, Level> {
  const levels = levelsByScore(items, score);
  return new Map(items.map((item, index) => [id(item), levels[index]]));
}

/** Quante lettere conta una parola o una frase, senza spazi né punteggiatura. */
export function letterCount(text: string): number {
  return text.replace(/[^\p{L}\p{N}]/gu, "").length;
}

/**
 * Un punteggio di difficoltà per leggere o scrivere una parola: conta le lettere e,
 * con un peso minore, le consonanti vicine (doppie e gruppi come "str" o "cch").
 */
export function wordDifficulty(text: string): number {
  const letters = text.toLocaleLowerCase().replace(/[^\p{L}]/gu, "");
  const clusters = letters.match(/[^aeiouàèéìíòóùúy]{2,}/g) ?? [];
  return letters.length + clusters.reduce((total, cluster) => total + (cluster.length - 1) * 0.5, 0);
}
