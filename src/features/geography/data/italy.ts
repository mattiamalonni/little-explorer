/**
 * Una cartina d'Italia semplificata, disegnata da coordinate approssimate (longitudine, latitudine).
 * Basta per riconoscere la forma dello stivale e la posizione di città, mari, fiumi e laghi.
 */
export type LonLat = readonly [number, number];

const WEST = 6.3;
const NORTH = 47.3;
/** Il coseno di 42° corregge la larghezza dei gradi di longitudine. */
const LON_SCALE = 0.743;
const SCALE = 20;

export const ITALY_VIEWBOX = { width: 192, height: 220 } as const;

export function project([lon, lat]: LonLat): [number, number] {
  return [round((lon - WEST) * LON_SCALE * SCALE), round((NORTH - lat) * SCALE)];
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

function polygon(points: readonly LonLat[]): string {
  return `${points.map((point, index) => `${index === 0 ? "M" : "L"}${project(point).join(" ")}`).join(" ")} Z`;
}

function polyline(points: readonly LonLat[]): string {
  return points.map((point, index) => `${index === 0 ? "M" : "L"}${project(point).join(" ")}`).join(" ");
}

const MAINLAND: LonLat[] = [
  [7.53, 43.78],
  [8.0, 43.88],
  [8.48, 44.31],
  [8.93, 44.41],
  [9.4, 44.25],
  [9.85, 44.07],
  [10.2, 43.92],
  [10.3, 43.55],
  [10.5, 43.0],
  [10.95, 42.75],
  [11.1, 42.42],
  [11.8, 42.1],
  [12.25, 41.75],
  [12.62, 41.45],
  [13.05, 41.22],
  [13.55, 41.2],
  [14.05, 40.85],
  [14.25, 40.83],
  [14.35, 40.62],
  [14.75, 40.67],
  [14.95, 40.4],
  [15.0, 40.15],
  [15.6, 40.05],
  [15.8, 39.6],
  [16.05, 39.0],
  [16.2, 38.75],
  [15.85, 38.65],
  [15.9, 38.45],
  [15.7, 38.25],
  [15.65, 38.0],
  [16.05, 37.92],
  [16.55, 38.45],
  [17.15, 38.9],
  [17.15, 39.2],
  [16.6, 39.75],
  [16.8, 40.35],
  [17.25, 40.45],
  [17.9, 40.25],
  [18.0, 40.05],
  [18.37, 39.8],
  [18.52, 40.15],
  [18.0, 40.63],
  [16.87, 41.13],
  [16.2, 41.4],
  [15.9, 41.6],
  [16.15, 41.72],
  [16.18, 41.9],
  [15.6, 41.93],
  [15.0, 42.0],
  [14.4, 42.3],
  [14.2, 42.47],
  [13.85, 42.9],
  [13.6, 43.5],
  [13.5, 43.62],
  [12.9, 43.9],
  [12.57, 44.06],
  [12.3, 44.45],
  [12.45, 44.85],
  [12.55, 45.0],
  [12.3, 45.3],
  [12.4, 45.5],
  [12.9, 45.6],
  [13.15, 45.7],
  [13.75, 45.7],
  [13.9, 45.6],
  [13.6, 45.85],
  [13.4, 46.2],
  [13.7, 46.52],
  [12.9, 46.62],
  [12.3, 46.65],
  [12.15, 47.0],
  [11.5, 47.0],
  [10.95, 46.77],
  [10.45, 46.85],
  [10.1, 46.6],
  [10.25, 46.35],
  [9.4, 46.5],
  [9.0, 45.85],
  [8.7, 46.1],
  [8.45, 46.45],
  [8.03, 46.25],
  [7.86, 45.92],
  [6.85, 45.83],
  [6.95, 45.6],
  [7.1, 45.2],
  [6.65, 45.0],
  [7.0, 44.7],
  [6.9, 44.4],
  [7.65, 44.15],
];

const SICILY: LonLat[] = [
  [15.55, 38.27],
  [15.25, 38.25],
  [14.6, 38.05],
  [13.75, 38.03],
  [13.35, 38.2],
  [12.9, 38.1],
  [12.73, 38.18],
  [12.5, 38.0],
  [12.42, 37.8],
  [12.6, 37.65],
  [13.2, 37.5],
  [13.6, 37.27],
  [14.25, 37.05],
  [14.55, 36.78],
  [15.1, 36.68],
  [15.3, 37.05],
  [15.1, 37.3],
  [15.1, 37.5],
  [15.25, 37.85],
];

const SARDINIA: LonLat[] = [
  [9.2, 41.25],
  [9.5, 41.1],
  [9.65, 40.9],
  [9.83, 40.52],
  [9.7, 40.05],
  [9.68, 39.9],
  [9.6, 39.4],
  [9.55, 39.12],
  [9.1, 39.2],
  [8.85, 38.9],
  [8.6, 38.9],
  [8.4, 39.05],
  [8.45, 39.4],
  [8.5, 39.75],
  [8.4, 40.0],
  [8.48, 40.3],
  [8.3, 40.6],
  [8.15, 40.95],
  [8.4, 40.85],
  [8.7, 40.92],
];

/** La Corsica è francese: la disegniamo in grigio, solo per non lasciare un buco nel mare. */
const CORSICA: LonLat[] = [
  [9.4, 43.0],
  [9.55, 42.6],
  [9.55, 42.1],
  [9.4, 41.7],
  [9.2, 41.38],
  [8.8, 41.6],
  [8.6, 41.9],
  [8.6, 42.3],
  [8.7, 42.6],
  [9.25, 42.75],
];

export type ItalyIsland = "sicilia" | "sardegna";
export type ItalyRiver = "po" | "tevere" | "arno";
export type ItalyLake = "garda" | "maggiore" | "como" | "trasimeno";

export const ITALY_PATHS = {
  mainland: polygon(MAINLAND),
  sicilia: polygon(SICILY),
  sardegna: polygon(SARDINIA),
  corsica: polygon(CORSICA),
} as const;

export const RIVER_PATHS: Record<ItalyRiver, string> = {
  po: polyline([
    [7.1, 44.7],
    [7.68, 45.07],
    [8.6, 45.1],
    [9.7, 45.05],
    [10.5, 45.0],
    [11.5, 44.98],
    [12.45, 44.95],
  ]),
  tevere: polyline([
    [12.05, 43.75],
    [12.35, 43.2],
    [12.5, 42.5],
    [12.5, 41.9],
    [12.25, 41.75],
  ]),
  arno: polyline([
    [11.65, 43.85],
    [11.25, 43.77],
    [10.8, 43.7],
    [10.3, 43.68],
  ]),
};

export const LAKES: Record<ItalyLake, { center: LonLat; rx: number; ry: number }> = {
  garda: { center: [10.68, 45.62], rx: 2.6, ry: 5 },
  maggiore: { center: [8.62, 45.95], rx: 1.8, ry: 4.4 },
  como: { center: [9.27, 46.0], rx: 1.8, ry: 4.2 },
  trasimeno: { center: [12.1, 43.13], rx: 2.6, ry: 2.2 },
};

export type ItalyMapScene = {
  /** Il punto da riconoscere. */
  marker?: LonLat;
  island?: ItalyIsland;
  river?: ItalyRiver;
  lake?: ItalyLake;
};
