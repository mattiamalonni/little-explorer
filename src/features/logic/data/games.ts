import type { ReviewInfo } from "@/features/gamification/lib/review";
export type LogicGameId = "patterns" | "odd-one-out" | "matrices" | "riddles" | "robot" | "scales" | "mixed";
export type LogicKind = Exclude<LogicGameId, "mixed">;

export type ShapeKind = "circle" | "square" | "triangle" | "star" | "diamond" | "heart" | "arrow" | "dots";
export type ShapeColor = "coral" | "sun" | "sky" | "green" | "violet";
export type ShapeSize = "small" | "medium" | "large" | "xlarge";
export type Direction = "up" | "down" | "left" | "right";

export type ShapeToken = {
  kind: ShapeKind;
  color: ShapeColor;
  size: ShapeSize;
  /** Per le frecce: gradi in senso orario, 0 = verso l'alto. */
  rotation?: number;
  /** Per i pallini: quanti sono. */
  count?: number;
};

/** Una casella da guardare: una forma, una figura o un testo (numero o lettera). */
export type Tile = { shape?: ShapeToken; image?: string; text?: string };

export type Step = { direction: Direction; times: number };

export type Board = {
  cols: number;
  rows: number;
  start: number;
  target?: number;
  rocks: number[];
  /** Caselle segnate con una lettera, tra cui scegliere dove arriva il robot. */
  marks?: { cell: number; letter: string }[];
};

/** Una bilancia: il piatto più pesante va giù. */
export type Scale = { left: Tile[]; right: Tile[]; tilt: "left" | "right" | "even" };

export type Option = {
  id: string;
  label: string;
  tile?: Tile;
  program?: Step[];
  /** Una freccia singola, per completare un programma. */
  step?: Step;
};

export type Game = {
  id: LogicGameId;
  title: string;
  subtitle: string;
  description: string;
  sticker: string;
};

export type Question = {
  id: string;
  gameId: LogicGameId;
  kind: LogicKind;
  prompt: string;
  instruction: string;
  options: Option[];
  answer: string;
  explanation: string;
  /** Sequenze e intrusi. Nelle sequenze, se `blankIndex` manca, il "?" è in fondo. */
  sequence?: Tile[];
  blankIndex?: number;
  matrix?: { size: number; cells: Tile[]; blank: number };
  clues?: string[];
  board?: Board;
  program?: Step[];
  programBlank?: number;
  scales?: Scale[];
};

export type Answer = { question: Question; selected: string; correct: boolean };

export type Round = {
  id: string;
  gameId: LogicGameId;
  questions: Question[];
  answers: Answer[];
  roundLength: number;
  /** I tipi di sfida scelti per il gioco misto. */
  kinds?: LogicKind[];
  /** Presente solo nei round di ripasso degli errori. */
  review?: ReviewInfo;
};

export type RoundConfig = { roundLength?: number; kinds?: readonly string[] };

export const ROUND_LENGTH = 6;

export const SHAPES = ["circle", "square", "triangle", "star", "diamond", "heart"] as const satisfies readonly ShapeKind[];
type BasicShape = (typeof SHAPES)[number];
export const COLORS: readonly ShapeColor[] = ["coral", "sun", "sky", "green", "violet"];
export const SIZES: readonly ShapeSize[] = ["small", "medium", "large", "xlarge"];
export const DIRECTIONS: readonly Direction[] = ["up", "right", "down", "left"];

export const shapeColors: Record<ShapeColor, string> = {
  coral: "#e0604c",
  sun: "#e8b83e",
  sky: "#4f86b5",
  green: "#5f9a68",
  violet: "#8b6bb1",
};

const shapeNames: Record<ShapeKind, string> = {
  circle: "cerchio",
  square: "quadrato",
  triangle: "triangolo",
  star: "stella",
  diamond: "rombo",
  heart: "cuore",
  arrow: "freccia",
  dots: "pallini",
};

const shapeArticles: Record<ShapeKind, string> = {
  circle: "un",
  square: "un",
  triangle: "un",
  star: "una",
  diamond: "un",
  heart: "un",
  arrow: "una",
  dots: "dei",
};

const shapePluralNames: Record<BasicShape, string> = {
  circle: "cerchi",
  square: "quadrati",
  triangle: "triangoli",
  star: "stelle",
  diamond: "rombi",
  heart: "cuori",
};

const colorNames: Record<ShapeColor, string> = {
  coral: "rosso",
  sun: "giallo",
  sky: "blu",
  green: "verde",
  violet: "viola",
};

const sizeNames: Record<ShapeSize, string> = {
  small: "piccolo",
  medium: "medio",
  large: "grande",
  xlarge: "grandissimo",
};

const directionNames: Record<Direction, { label: string; where: string; arrow: string }> = {
  up: { label: "Su", where: "in alto", arrow: "↑" },
  right: { label: "Destra", where: "a destra", arrow: "→" },
  down: { label: "Giù", where: "in basso", arrow: "↓" },
  left: { label: "Sinistra", where: "a sinistra", arrow: "←" },
};

const ROTATION_NAMES: Record<number, string> = {
  0: "in alto",
  45: "in alto a destra",
  90: "a destra",
  135: "in basso a destra",
  180: "in basso",
  225: "in basso a sinistra",
  270: "a sinistra",
  315: "in alto a sinistra",
};

export const games: Game[] = [
  {
    id: "patterns",
    title: "Cosa viene dopo?",
    subtitle: "Sequenze",
    description: "Forme, colori, frecce che girano e numeri che crescono: scopri la regola e continua la serie.",
    sticker: "Occhio alla regola",
  },
  {
    id: "odd-one-out",
    title: "Trova l'intruso",
    subtitle: "Uno è diverso",
    description: "Animali che volano, frutti, numeri pari, insetti: tre si somigliano, uno no. Quale e perché?",
    sticker: "Uno non c'entra",
  },
  {
    id: "matrices",
    title: "Il quadrato magico",
    subtitle: "Griglie 3 × 3",
    description: "Righe e colonne seguono una regola: trova la forma che manca nella griglia.",
    sticker: "Righe e colonne",
  },
  {
    id: "riddles",
    title: "Chi sono?",
    subtitle: "Indizi",
    description: "Leggi gli indizi, scarta una forma alla volta e scopri chi si nasconde.",
    sticker: "Detective!",
  },
  {
    id: "robot",
    title: "Il robot programmatore",
    subtitle: "Coding",
    description: "Leggi il programma di frecce, evita i sassi e porta il robot fino alla stella.",
    sticker: "Un passo alla volta",
  },
  {
    id: "scales",
    title: "Le bilance",
    subtitle: "Pesi e confronti",
    description: "Guarda come pendono le bilance e ragiona: chi pesa di più? Quante forme servono?",
    sticker: "Pesa e ragiona",
  },
  {
    id: "mixed",
    title: "Mente svelta",
    subtitle: "Un po' di tutto",
    description: "Sequenze, intrusi, griglie, indizi, robot e bilance in un'unica sfida.",
    sticker: "Pensa e scopri",
  },
];

export const KINDS: readonly LogicKind[] = ["patterns", "odd-one-out", "matrices", "riddles", "robot", "scales"];

/** I vecchi giochi, ora assorbiti da quelli nuovi. */
export const legacyGameIds: Record<string, LogicGameId> = {
  sizes: "scales",
  directions: "robot",
};

export function getGame(id: string): Game | undefined {
  return games.find((game) => game.id === id);
}

/* ------------------------------------------------------------------ */
/* Etichette                                                          */
/* ------------------------------------------------------------------ */

const FEMININE = new Set<ShapeKind>(["star", "arrow"]);
const FEMININE_FORMS: Record<string, string> = {
  rosso: "rossa",
  giallo: "gialla",
  piccolo: "piccola",
  medio: "media",
  grandissimo: "grandissima",
};

/** Accorda l'aggettivo con la forma: "stella rossa", "cerchio rosso". */
function agree(adjective: string, kind: ShapeKind): string {
  return FEMININE.has(kind) ? (FEMININE_FORMS[adjective] ?? adjective) : adjective;
}

/** L'articolo determinativo: "la stella", "il cerchio". */
export function article(kind: ShapeKind): string {
  return FEMININE.has(kind) ? "la" : "il";
}

/** Forma e colore, senza la grandezza: "stella rossa". */
export function shapeName(token: ShapeToken): string {
  return `${shapeNames[token.kind]} ${agree(colorNames[token.color], token.kind)}`;
}

export function shapeLabel(token: ShapeToken): string {
  if (token.kind === "arrow") return `freccia ${agree(colorNames[token.color], "arrow")} ${ROTATION_NAMES[token.rotation ?? 0]}`;
  if (token.kind === "dots") return `${token.count ?? 0} ${token.count === 1 ? "pallino" : "pallini"}`;
  return `${shapeName(token)} ${agree(sizeNames[token.size], token.kind)}`;
}

const IMAGE_LABELS: Record<string, string> = {
  bird: "l'uccellino",
  butterfly: "la farfalla",
  bee: "l'ape",
  eagle: "l'aquila",
  owl: "il gufo",
  parrot: "il pappagallo",
  dove: "la colomba",
  bat: "il pipistrello",
  dog: "il cane",
  cat: "il gatto",
  horse: "il cavallo",
  cow: "la mucca",
  pig: "il maiale",
  rabbit: "il coniglio",
  elephant: "l'elefante",
  turtle: "la tartaruga",
  fish: "il pesce",
  whale: "la balena",
  dolphin: "il delfino",
  octopus: "il polpo",
  shark: "lo squalo",
  crab: "il granchio",
  "tropical-fish": "il pesce tropicale",
  lion: "il leone",
  giraffe: "la giraffa",
  sheep: "la pecora",
  monkey: "la scimmia",
  apple: "la mela",
  banana: "la banana",
  pear: "la pera",
  cherries: "le ciliegie",
  strawberry: "la fragola",
  grapes: "l'uva",
  orange: "l'arancia",
  peach: "la pesca",
  kiwi: "il kiwi",
  watermelon: "l'anguria",
  pineapple: "l'ananas",
  lemon: "il limone",
  carrot: "la carota",
  broccoli: "i broccoli",
  potato: "la patata",
  onion: "la cipolla",
  cucumber: "il cetriolo",
  peas: "i piselli",
  corn: "il mais",
  garlic: "l'aglio",
  airplane: "l'aereo",
  helicopter: "l'elicottero",
  rocket: "il razzo",
  car: "l'automobile",
  bus: "l'autobus",
  train: "il treno",
  bicycle: "la bicicletta",
  boat: "la barca",
  snow: "il fiocco di neve",
  ice: "il ghiaccio",
  "ice-cream": "il gelato",
  snowy: "la nevicata",
  sun: "il sole",
  fire: "il fuoco",
  pencil: "la matita",
  pen: "la penna",
  ruler: "il righello",
  notebook: "il quaderno",
  scissors: "le forbici",
  book: "il libro",
  backpack: "lo zaino",
  ball: "il pallone",
  "teddy-bear": "l'orsacchiotto",
  pizza: "la pizza",
  ant: "la formica",
  ladybug: "la coccinella",
  spider: "il ragno",
  snail: "la lumaca",
};

export function tileLabel(tile: Tile): string {
  if (tile.shape) return shapeLabel(tile.shape);
  if (tile.image) return IMAGE_LABELS[tile.image] ?? tile.image;
  return tile.text ?? "";
}

export function directionLabel(direction: Direction): string {
  return directionNames[direction].label;
}

export function directionArrow(direction: Direction): string {
  return directionNames[direction].arrow;
}

function stepLabel(step: Step): string {
  return `${step.times} ${step.times === 1 ? "passo" : "passi"} ${directionNames[step.direction].where}`;
}

export function programLabel(program: readonly Step[]): string {
  return program.map(stepLabel).join(", poi ");
}

/* ------------------------------------------------------------------ */
/* Strumenti                                                          */
/* ------------------------------------------------------------------ */

function token(kind: ShapeKind, color: ShapeColor, size: ShapeSize = "medium", extra: Partial<ShapeToken> = {}): ShapeToken {
  return { kind, color, size, ...extra };
}

function shapeTile(kind: ShapeKind, color: ShapeColor, size: ShapeSize = "medium", extra: Partial<ShapeToken> = {}): Tile {
  return { shape: token(kind, color, size, extra) };
}

function shuffle<T>(values: readonly T[], random: () => number): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function pick<T>(values: readonly T[], random: () => number): T {
  return values[Math.floor(random() * values.length)];
}

function pickMany<T>(values: readonly T[], count: number, random: () => number): T[] {
  return shuffle(values, random).slice(0, count);
}

function randomInt(min: number, max: number, random: () => number): number {
  return min + Math.floor(random() * (max - min + 1));
}

export function tileKey(tile: Tile): string {
  if (tile.shape) {
    const { kind, color, size, rotation, count } = tile.shape;
    return `${kind}|${color}|${size}|${rotation ?? ""}|${count ?? ""}`;
  }
  return tile.image ? `img:${tile.image}` : `txt:${tile.text}`;
}

function uniqueId(prefix: string, index: number): string {
  return `logic-${prefix}-${index}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Quattro scelte (la giusta più tre diverse), in ordine casuale. */
function tileOptions(correct: Tile, candidates: readonly Tile[], random: () => number): { options: Option[]; answer: string } {
  const seen = new Set([tileKey(correct)]);
  const wrong: Tile[] = [];
  for (const candidate of candidates) {
    const key = tileKey(candidate);
    if (seen.has(key)) continue;
    seen.add(key);
    wrong.push(candidate);
    if (wrong.length === 3) break;
  }
  const options = shuffle([correct, ...wrong], random).map((tile, index) => ({
    id: `o${index + 1}`,
    label: tileLabel(tile),
    tile,
  }));
  return { options, answer: options.find((option) => tileKey(option.tile!) === tileKey(correct))!.id };
}

/* ------------------------------------------------------------------ */
/* Sequenze                                                           */
/* ------------------------------------------------------------------ */

type PatternRule = {
  /** La serie completa, compresa la casella da indovinare in fondo. */
  full: Tile[];
  /** Alternative sbagliate per una casella della serie. */
  variants: (tile: Tile) => Tile[];
  rule: string;
  /** I numeri non si nascondono nel mezzo: la domanda resta "cosa viene dopo?". */
  endOnly?: boolean;
};

function shapePattern(random: () => number): PatternRule {
  const style = pick(["AB", "ABC", "AAB", "ABB"] as const, random);
  const color = pick(COLORS, random);
  const kinds = pickMany(SHAPES, 3, random);
  const unit = { AB: [0, 1], ABC: [0, 1, 2], AAB: [0, 0, 1], ABB: [0, 1, 1] }[style];
  const length = style === "AB" ? 7 : 7;
  const full = Array.from({ length }, (_, index) => shapeTile(kinds[unit[index % unit.length]], color));
  const used = new Set(unit.map((position) => kinds[position]));
  return {
    full,
    variants: (tile) =>
      [
        ...[...used].map((kind) => shapeTile(kind, color)),
        ...SHAPES.filter((kind) => !used.has(kind)).map((kind) => shapeTile(kind, color)),
      ].filter((other) => tileKey(other) !== tileKey(tile)),
    rule:
      style === "AAB"
        ? `La regola è: due ${shapePluralNames[kinds[0]]}, poi un ${shapeNames[kinds[1]]}, e si ricomincia.`
        : style === "ABB"
          ? `La regola è: un ${shapeNames[kinds[0]]}, poi due ${shapePluralNames[kinds[1]]}, e si ricomincia.`
          : `Le forme si ripetono sempre nello stesso giro: ${unit.map((position) => shapeNames[kinds[position]]).join(", ")}.`,
  };
}

function colorPattern(random: () => number): PatternRule {
  const kind = pick(SHAPES, random);
  const colors = pickMany(COLORS, random() < 0.5 ? 2 : 3, random);
  const full = Array.from({ length: 7 }, (_, index) => shapeTile(kind, colors[index % colors.length]));
  return {
    full,
    variants: (tile) => COLORS.map((color) => shapeTile(kind, color)).filter((other) => tileKey(other) !== tileKey(tile)),
    rule: `I colori si ripetono sempre nello stesso ordine: ${colors.map((color) => colorNames[color]).join(", ")}.`,
  };
}

/** Due regole insieme: le forme girano ogni tre, i colori ogni due. */
function doublePattern(random: () => number): PatternRule {
  const kinds = pickMany(SHAPES, 3, random);
  const colors = pickMany(COLORS, 2, random);
  const full = Array.from({ length: 7 }, (_, index) => shapeTile(kinds[index % 3], colors[index % 2]));
  return {
    full,
    variants: (tile) => {
      const { kind, color } = tile.shape!;
      const otherColor = colors.find((value) => value !== color)!;
      const otherKinds = kinds.filter((value) => value !== kind);
      return [
        shapeTile(kind, otherColor),
        shapeTile(otherKinds[0], color),
        shapeTile(otherKinds[1], otherColor),
        shapeTile(otherKinds[0], otherColor),
      ];
    },
    rule: `Qui ci sono due regole insieme: le forme fanno ${kinds.map((value) => shapeNames[value]).join(", ")}, mentre i colori si alternano ${colorNames[colors[0]]} e ${colorNames[colors[1]]}.`,
  };
}

function sizePattern(random: () => number): PatternRule {
  const kind = pick(SHAPES, random);
  const colors = pickMany(COLORS, 2, random);
  const grow = random() < 0.5;
  const order = grow ? SIZES : [...SIZES].reverse();
  // Due giri: piccolo → grandissimo, poi si ricomincia. Il colore si alterna.
  const full = Array.from({ length: 6 }, (_, index) => shapeTile(kind, colors[index % 2], order[index % 4]));
  return {
    full,
    variants: (tile) =>
      [
        ...SIZES.map((size) => shapeTile(kind, tile.shape!.color, size)),
        ...SIZES.map((size) =>
          shapeTile(
            kind,
            colors.find((value) => value !== tile.shape!.color)!,
            size,
          ),
        ),
      ].filter((other) => tileKey(other) !== tileKey(tile)),
    rule: grow
      ? `Le forme crescono, dalla più piccola alla più grande, poi si ricomincia. E il colore si alterna: ${colorNames[colors[0]]}, ${colorNames[colors[1]]}.`
      : `Le forme rimpiccioliscono, dalla più grande alla più piccola, poi si ricomincia. E il colore si alterna: ${colorNames[colors[0]]}, ${colorNames[colors[1]]}.`,
  };
}

function arrowPattern(random: () => number): PatternRule {
  const step = pick([90, 45, -90, 135], random);
  const color = pick(COLORS, random);
  const start = pick([0, 90, 180, 270], random);
  const angle = (index: number) => (((start + step * index) % 360) + 360) % 360;
  const full = Array.from({ length: 6 }, (_, index) => shapeTile("arrow", color, "medium", { rotation: angle(index) }));
  const turn = step > 0 ? "in senso orario, come le lancette" : "al contrario delle lancette";
  const amount =
    Math.abs(step) === 90
      ? "di un quarto di giro"
      : Math.abs(step) === 45
        ? "di mezzo quarto di giro"
        : "di un quarto e mezzo di giro";
  return {
    full,
    variants: (tile) =>
      shuffle([0, 45, 90, 135, 180, 225, 270, 315], random)
        .map((rotation) => shapeTile("arrow", color, "medium", { rotation }))
        .filter((other) => tileKey(other) !== tileKey(tile)),
    rule: `A ogni passo la freccia gira ${amount}, ${turn}.`,
  };
}

function dotsPattern(random: () => number): PatternRule {
  const step = pick([1, 1, 2, -1], random);
  const start = step > 0 ? randomInt(1, step === 2 ? 1 : 3, random) : randomInt(6, 8, random);
  const color = pick(COLORS, random);
  const full = Array.from({ length: 5 }, (_, index) => shapeTile("dots", color, "medium", { count: start + step * index }));
  return {
    full,
    variants: (tile) => {
      const count = tile.shape!.count!;
      return [count + 1, count - 1, count + 2, count - 2, count + 3]
        .filter((value) => value >= 1 && value <= 10)
        .map((value) => shapeTile("dots", color, "medium", { count: value }));
    },
    rule:
      step > 0 ? `Ogni volta ci sono ${step === 1 ? "un pallino" : "due pallini"} in più.` : "Ogni volta c'è un pallino in meno.",
  };
}

function numberPattern(random: () => number): PatternRule {
  const type = pick(["plus", "plus", "minus", "double"] as const, random);
  let values: number[];
  let rule: string;
  if (type === "double") {
    const start = pick([1, 2, 3], random);
    values = Array.from({ length: 5 }, (_, index) => start * 2 ** index);
    rule = "Ogni numero è il doppio di quello prima.";
  } else if (type === "minus") {
    const step = pick([2, 3, 5, 10], random);
    const start = step * randomInt(5, 7, random) + (step === 10 ? 0 : randomInt(0, 2, random));
    values = Array.from({ length: 5 }, (_, index) => start - step * index);
    rule = `Ogni volta si toglie ${step}.`;
  } else {
    const step = pick([2, 3, 4, 5, 10], random);
    const start = randomInt(0, step === 10 ? 3 : 6, random) + (step === 10 ? 10 * randomInt(0, 2, random) : 0);
    values = Array.from({ length: 5 }, (_, index) => start + step * index);
    rule = `Ogni volta si aggiunge ${step}.`;
  }
  return {
    full: values.map((value) => ({ text: String(value) })),
    variants: (tile) => {
      const value = Number(tile.text);
      const gap = Math.abs(values[1] - values[0]);
      return shuffle([value + 1, value - 1, value + gap, value - gap, value + 2, value + 10], random)
        .filter((other) => other >= 0)
        .map((other) => ({ text: String(other) }));
    },
    rule,
    endOnly: true,
  };
}

const PATTERN_RULES = [shapePattern, colorPattern, doublePattern, sizePattern, arrowPattern, dotsPattern, numberPattern];

function createPattern(gameId: LogicGameId, index: number, random: () => number): Question {
  const { full, variants, rule, endOnly } = pick(PATTERN_RULES, random)(random);
  const middle = !endOnly && random() < 0.35;
  if (middle) {
    const blankIndex = randomInt(1, full.length - 2, random);
    const correct = full[blankIndex];
    const { options, answer } = tileOptions(correct, variants(correct), random);
    return {
      id: uniqueId("patterns", index),
      gameId,
      kind: "patterns",
      prompt: "Quale manca?",
      instruction: "Nel riquadro con il punto di domanda manca un pezzo: scopri la regola e scegli.",
      sequence: full,
      blankIndex,
      options,
      answer,
      explanation: `${rule} Al posto del punto di domanda va: ${tileLabel(correct)}.`,
    };
  }
  const correct = full[full.length - 1];
  const { options, answer } = tileOptions(correct, variants(correct), random);
  return {
    id: uniqueId("patterns", index),
    gameId,
    kind: "patterns",
    prompt: "Cosa viene dopo?",
    instruction: "Guarda la serie, trova la regola e scegli come continua.",
    sequence: full.slice(0, -1),
    options,
    answer,
    explanation: `${rule} Quindi adesso tocca a: ${tileLabel(correct)}.`,
  };
}

/* ------------------------------------------------------------------ */
/* L'intruso                                                          */
/* ------------------------------------------------------------------ */

type Category = {
  members: string[];
  outsiders: string[];
  why: (odd: string) => string;
};

const CATEGORIES: Category[] = [
  {
    members: ["bird", "butterfly", "bee", "eagle", "owl", "parrot", "dove", "bat"],
    outsiders: ["dog", "cat", "horse", "cow", "pig", "rabbit", "elephant", "turtle"],
    why: (odd) => `Gli altri sanno volare, ${odd} no.`,
  },
  {
    members: ["fish", "whale", "dolphin", "octopus", "shark", "crab", "tropical-fish"],
    outsiders: ["lion", "dog", "horse", "giraffe", "cow", "sheep", "monkey", "rabbit"],
    why: (odd) => `Gli altri vivono nell'acqua, ${odd} vive sulla terra.`,
  },
  {
    members: [
      "apple",
      "banana",
      "pear",
      "cherries",
      "strawberry",
      "grapes",
      "orange",
      "peach",
      "kiwi",
      "watermelon",
      "pineapple",
      "lemon",
    ],
    outsiders: ["carrot", "broccoli", "potato", "onion", "cucumber", "peas", "garlic"],
    why: (odd) => `Gli altri sono frutta, ${odd} è una verdura.`,
  },
  {
    members: ["carrot", "broccoli", "potato", "onion", "cucumber", "peas", "garlic"],
    outsiders: ["apple", "banana", "pear", "cherries", "strawberry", "grapes", "orange", "peach"],
    why: (odd) => `Gli altri sono verdure, ${odd} è frutta.`,
  },
  {
    members: ["car", "bus", "train", "bicycle"],
    outsiders: ["airplane", "helicopter", "rocket", "boat"],
    why: (odd) => `Gli altri viaggiano sulla terra, ${odd} no.`,
  },
  {
    members: ["airplane", "helicopter", "rocket"],
    outsiders: ["car", "bus", "train", "bicycle", "boat"],
    why: (odd) => `Gli altri volano in cielo, ${odd} no.`,
  },
  {
    members: ["snow", "ice", "ice-cream", "snowy"],
    outsiders: ["sun", "fire"],
    why: (odd) => `Gli altri sono freddi, ${odd} è caldo.`,
  },
  {
    members: ["pencil", "pen", "ruler", "notebook", "scissors", "book", "backpack"],
    outsiders: ["ball", "teddy-bear", "pizza", "banana"],
    why: (odd) => `Gli altri si usano a scuola, ${odd} no.`,
  },
  {
    members: ["ant", "bee", "butterfly", "ladybug"],
    outsiders: ["spider", "snail"],
    why: (odd) =>
      odd === "il ragno"
        ? "Gli altri sono insetti e hanno sei zampe. Il ragno ne ha otto: non è un insetto!"
        : `Gli altri sono insetti e hanno sei zampe. ${odd.charAt(0).toUpperCase()}${odd.slice(1)} non ha zampe: non è un insetto.`,
  },
];

function createOddOneOut(gameId: LogicGameId, index: number, random: () => number): Question {
  const roll = random();
  let group: Tile[];
  let oddIndex: number;
  let why: string;

  if (roll < 0.42) {
    const category = pick(CATEGORIES, random);
    const members = pickMany(category.members, 3, random);
    const odd = pick(category.outsiders, random);
    oddIndex = randomInt(0, 3, random);
    const images = [...members];
    images.splice(oddIndex, 0, odd);
    group = images.map((image) => ({ image }));
    why = category.why(IMAGE_LABELS[odd]);
  } else if (roll < 0.6) {
    const type = pick(["even", "odd", "digits", "vowels"] as const, random);
    oddIndex = randomInt(0, 3, random);
    let values: string[];
    let odd: string;
    if (type === "even" || type === "odd") {
      const pool = Array.from({ length: 20 }, (_, value) => value + 1);
      const wantEven = type === "even";
      values = pickMany(
        pool.filter((value) => (value % 2 === 0) === wantEven),
        3,
        random,
      ).map(String);
      odd = String(
        pick(
          pool.filter((value) => (value % 2 === 0) !== wantEven),
          random,
        ),
      );
      why = wantEven
        ? `Gli altri sono numeri pari: si dividono in due parti uguali. ${odd} è dispari.`
        : `Gli altri sono numeri dispari. ${odd} è pari: si divide in due parti uguali.`;
    } else if (type === "digits") {
      values = pickMany([2, 3, 4, 5, 6, 7, 8, 9], 3, random).map(String);
      odd = String(randomInt(11, 29, random));
      why = `Gli altri hanno una cifra sola, ${odd} ne ha due.`;
    } else {
      values = pickMany(["A", "E", "I", "O", "U"], 3, random);
      odd = pick(["B", "C", "D", "F", "L", "M", "N", "P", "R", "S", "T"], random);
      why = `Le altre sono vocali, la ${odd} è una consonante.`;
    }
    values.splice(oddIndex, 0, odd);
    group = values.map((text) => ({ text }));
  } else {
    const rule = pick(["color", "size", "shape"] as const, random);
    oddIndex = randomInt(0, 3, random);
    const kinds = pickMany(SHAPES, 4, random);
    const colors = pickMany(COLORS, 4, random);
    if (rule === "color") {
      // Forme tutte diverse: conta solo il colore.
      const [common, other] = pickMany(COLORS, 2, random);
      group = kinds.map((kind, position) => shapeTile(kind, position === oddIndex ? other : common));
      why = `Le forme sono tutte diverse, ma il colore no: sono tutte ${colorNames[common]}, tranne una che è ${colorNames[other]}.`;
    } else if (rule === "size") {
      const big = random() < 0.5;
      group = kinds.map((kind, position) =>
        shapeTile(kind, colors[position], position === oddIndex ? (big ? "xlarge" : "small") : "medium"),
      );
      why = `Forme e colori sono tutti diversi: conta la grandezza. Una sola è ${big ? "più grande" : "più piccola"} delle altre.`;
    } else {
      const [common, other] = pickMany(SHAPES, 2, random);
      group = colors.map((color, position) => shapeTile(position === oddIndex ? other : common, color));
      why = `I colori sono tutti diversi: conta la forma. Gli altri sono ${shapePluralNames[common]}, quello diverso è un${other === "star" ? "a" : ""} ${shapeNames[other]}.`;
    }
  }

  const options = group.map((tile, position) => ({ id: `o${position + 1}`, label: tileLabel(tile), tile }));
  return {
    id: uniqueId("odd", index),
    gameId,
    kind: "odd-one-out",
    prompt: "Quale non c'entra?",
    instruction: "Tre si somigliano per qualcosa, uno no. Pensa al perché!",
    sequence: group,
    options,
    answer: options[oddIndex].id,
    explanation: why,
  };
}

/* ------------------------------------------------------------------ */
/* Il quadrato magico                                                 */
/* ------------------------------------------------------------------ */

function createMatrix(gameId: LogicGameId, index: number, random: () => number): Question {
  const type = pick(["row-col", "latin", "double-latin", "sizes", "dots"] as const, random);
  const kinds = pickMany(SHAPES, 3, random);
  const colors = pickMany(COLORS, 3, random);
  const flip = random() < 0.5;
  const cells: Tile[] = [];
  let rule: string;

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      if (type === "row-col") {
        const [shapeIndex, colorIndex] = flip ? [col, row] : [row, col];
        cells.push(shapeTile(kinds[shapeIndex], colors[colorIndex]));
      } else if (type === "latin") {
        cells.push(shapeTile(kinds[(row + col) % 3], colors[0]));
      } else if (type === "double-latin") {
        cells.push(shapeTile(kinds[(row + col) % 3], colors[(row + 2 * col) % 3]));
      } else if (type === "sizes") {
        const sizes: ShapeSize[] = ["small", "medium", "large"];
        cells.push(shapeTile(kinds[row], colors[row], sizes[flip ? 2 - col : col]));
      } else {
        cells.push(shapeTile("dots", colors[0], "medium", { count: row + col + 1 }));
      }
    }
  }

  if (type === "row-col") {
    rule = flip
      ? "In ogni colonna c'è la stessa forma, in ogni riga lo stesso colore."
      : "In ogni riga c'è la stessa forma, in ogni colonna lo stesso colore.";
  } else if (type === "latin") {
    rule = "In ogni riga e in ogni colonna ci sono tutte e tre le forme, una volta sola.";
  } else if (type === "double-latin") {
    rule = "In ogni riga e in ogni colonna ogni forma compare una volta sola, e così anche ogni colore.";
  } else if (type === "sizes") {
    rule = flip
      ? "Ogni riga ha la sua forma e il suo colore, e da sinistra a destra le forme rimpiccioliscono."
      : "Ogni riga ha la sua forma e il suo colore, e da sinistra a destra le forme crescono.";
  } else {
    rule = "Andando a destra c'è un pallino in più, e anche scendendo di una riga.";
  }

  const blank = randomInt(0, 8, random);
  const correct = cells[blank];
  const shape = correct.shape!;
  const candidates: Tile[] =
    type === "dots"
      ? [1, -1, 2, -2]
          .map((delta) => shapeTile("dots", shape.color, "medium", { count: shape.count! + delta }))
          .filter((tile) => tile.shape!.count! >= 1)
      : shuffle(
          [
            ...kinds.filter((kind) => kind !== shape.kind).map((kind) => shapeTile(kind, shape.color, shape.size)),
            ...colors.filter((color) => color !== shape.color).map((color) => shapeTile(shape.kind, color, shape.size)),
            ...(["small", "medium", "large"] as ShapeSize[])
              .filter((size) => size !== shape.size && type === "sizes")
              .map((size) => shapeTile(shape.kind, shape.color, size)),
            ...cells.filter((tile) => tileKey(tile) !== tileKey(correct)),
          ],
          random,
        );
  const { options, answer } = tileOptions(correct, candidates, random);
  return {
    id: uniqueId("matrix", index),
    gameId,
    kind: "matrices",
    prompt: "Che cosa manca nella griglia?",
    instruction: "Guarda le righe e le colonne: seguono una regola. Trovala e completa il quadrato.",
    matrix: { size: 3, cells, blank },
    options,
    answer,
    explanation: `${rule} Al posto del punto di domanda va: ${tileLabel(correct)}.`,
  };
}

/* ------------------------------------------------------------------ */
/* Chi sono?                                                          */
/* ------------------------------------------------------------------ */

type Candidate = { kind: BasicShape; color: ShapeColor; size: "small" | "large" };
type Clue = { text: string; keeps: (candidate: Candidate) => boolean };

function shapeWithArticle(kind: ShapeKind): string {
  return `${shapeArticles[kind]} ${shapeNames[kind]}`;
}

function candidateLabel(candidate: Candidate): string {
  return shapeLabel(token(candidate.kind, candidate.color, candidate.size));
}

function sameCandidate(a: Candidate, b: Candidate): boolean {
  return a.kind === b.kind && a.color === b.color && a.size === b.size;
}

function createRiddle(gameId: LogicGameId, index: number, random: () => number): Question {
  for (let attempt = 0; attempt < 50; attempt++) {
    const target: Candidate = {
      kind: pick(SHAPES, random),
      color: pick(COLORS, random),
      size: random() < 0.5 ? "small" : "large",
    };
    const otherSize = target.size === "small" ? "large" : "small";
    // Ogni compagno differisce dal bersaglio per una cosa sola: servono più indizi insieme.
    const decoys: Candidate[] = [
      {
        ...target,
        color: pick(
          COLORS.filter((color) => color !== target.color),
          random,
        ),
      },
      {
        ...target,
        kind: pick(
          SHAPES.filter((kind) => kind !== target.kind),
          random,
        ),
      },
      { ...target, size: otherSize },
    ];
    const candidates = shuffle([target, ...decoys], random);

    const clues: Clue[] = [];
    // Colore: "è rosso" oppure "non è blu".
    clues.push(
      random() < 0.5
        ? { text: `È di colore ${colorNames[target.color]}.`, keeps: (c) => c.color === target.color }
        : { text: `Non è di colore ${colorNames[decoys[0].color]}.`, keeps: (c) => c.color !== decoys[0].color },
    );
    // Forma: "è un cerchio" oppure "non è una stella".
    clues.push(
      random() < 0.5
        ? { text: `È ${shapeWithArticle(target.kind)}.`, keeps: (c) => c.kind === target.kind }
        : { text: `Non è ${shapeWithArticle(decoys[1].kind)}.`, keeps: (c) => c.kind !== decoys[1].kind },
    );
    clues.push({
      text: target.size === "large" ? "È una forma grande." : "È una forma piccola.",
      keeps: (c) => c.size === target.size,
    });
    const ordered = shuffle(clues, random);
    const left = candidates.filter((candidate) => ordered.every((clue) => clue.keeps(candidate)));
    if (left.length !== 1 || !sameCandidate(left[0], target)) continue;

    const steps: string[] = [];
    let remaining = candidates;
    for (const clue of ordered) {
      const removed = remaining.filter((candidate) => !clue.keeps(candidate));
      remaining = remaining.filter((candidate) => clue.keeps(candidate));
      if (removed.length > 0) {
        const names = removed.map((candidate) => `${article(candidate.kind)} ${candidateLabel(candidate)}`).join(" e ");
        steps.push(`«${clue.text.replace(/\.$/, "")}»: via ${names}.`);
      }
    }
    const options = candidates.map((candidate, position) => ({
      id: `o${position + 1}`,
      label: candidateLabel(candidate),
      tile: shapeTile(candidate.kind, candidate.color, candidate.size),
    }));
    return {
      id: uniqueId("riddle", index),
      gameId,
      kind: "riddles",
      prompt: "Chi sono?",
      instruction: "Leggi tutti gli indizi: ognuno scarta qualcuno. Alla fine ne resta uno solo.",
      clues: ordered.map((clue) => clue.text),
      options,
      answer: options[candidates.indexOf(target)].id,
      explanation: `${steps.join(" ")} Resta ${article(target.kind)} ${candidateLabel(target)}.`,
    };
  }
  throw new Error("Impossibile creare l'indovinello");
}

/* ------------------------------------------------------------------ */
/* Il robot programmatore                                             */
/* ------------------------------------------------------------------ */

export const BOARD_SIZE = { cols: 5, rows: 4 } as const;

function neighbor(cell: number, direction: Direction, cols: number, rows: number): number | null {
  const row = Math.floor(cell / cols);
  const col = cell % cols;
  if (direction === "up") return row > 0 ? cell - cols : null;
  if (direction === "down") return row < rows - 1 ? cell + cols : null;
  if (direction === "left") return col > 0 ? cell - 1 : null;
  return col < cols - 1 ? cell + 1 : null;
}

/** Esegue il programma: restituisce la casella d'arrivo, oppure null se esce dalla griglia o tocca un sasso. */
export function runProgram(board: Board, program: readonly Step[]): number | null {
  let cell = board.start;
  for (const step of program) {
    for (let count = 0; count < step.times; count++) {
      const next = neighbor(cell, step.direction, board.cols, board.rows);
      if (next === null || board.rocks.includes(next)) return null;
      cell = next;
    }
  }
  return cell;
}

function sameProgram(a: readonly Step[], b: readonly Step[]): boolean {
  return (
    a.length === b.length && a.every((step, index) => step.direction === b[index].direction && step.times === b[index].times)
  );
}

function opposite(direction: Direction): Direction {
  return ({ up: "down", down: "up", left: "right", right: "left" } as const)[direction];
}

function randomProgram(board: Board, random: () => number): Step[] | null {
  const length = randomInt(2, 3, random);
  const program: Step[] = [];
  for (let index = 0; index < length; index++) {
    const previous = program[index - 1]?.direction;
    const choices = DIRECTIONS.filter((direction) => direction !== previous && (!previous || direction !== opposite(previous)));
    program.push({ direction: pick(choices, random), times: randomInt(1, 3, random) });
  }
  const end = runProgram(board, program);
  if (end === null) return null;
  // Niente giri inutili: la stella deve essere lontana almeno due passi, e il percorso quasi dritto.
  const distance =
    Math.abs((end % board.cols) - (board.start % board.cols)) +
    Math.abs(Math.floor(end / board.cols) - Math.floor(board.start / board.cols));
  const moves = program.reduce((sum, step) => sum + step.times, 0);
  return distance >= 2 && distance >= moves - 2 ? program : null;
}

function mutations(program: readonly Step[]): Step[][] {
  const result: Step[][] = [];
  program.forEach((step, index) => {
    for (const direction of DIRECTIONS) {
      if (direction !== step.direction)
        result.push(program.map((other, position) => (position === index ? { ...other, direction } : other)));
    }
    for (const delta of [-1, 1]) {
      const times = step.times + delta;
      if (times >= 1 && times <= 4)
        result.push(program.map((other, position) => (position === index ? { ...other, times } : other)));
    }
  });
  if (program.length >= 2) result.push([program[1], program[0], ...program.slice(2)]);
  return result;
}

function createRobot(gameId: LogicGameId, index: number, random: () => number): Question {
  const { cols, rows } = BOARD_SIZE;
  const type = pick(["where", "which", "missing"] as const, random);
  for (let attempt = 0; attempt < 200; attempt++) {
    const start = randomInt(0, cols * rows - 1, random);
    const rocks = pickMany(
      Array.from({ length: cols * rows }, (_, cell) => cell).filter((cell) => cell !== start),
      randomInt(3, 4, random),
      random,
    );
    const board: Board = { cols, rows, start, rocks };
    const program = randomProgram(board, random);
    if (!program) continue;
    const end = runProgram(board, program)!;
    const base = { id: uniqueId("robot", index), gameId, kind: "robot" as const };
    const route = `Il robot va ${programLabel(program)}`;

    if (type === "where") {
      const decoys = [
        ...new Set(
          shuffle(mutations(program), random)
            .map((other) => runProgram(board, other))
            .filter((cell): cell is number => cell !== null && cell !== end && cell !== start),
        ),
      ];
      const free = Array.from({ length: cols * rows }, (_, cell) => cell).filter(
        (cell) => cell !== start && cell !== end && !rocks.includes(cell) && !decoys.includes(cell),
      );
      const cells = [...decoys.slice(0, 3), ...shuffle(free, random)].slice(0, 3);
      if (cells.length < 3) continue;
      const letters = ["A", "B", "C", "D"];
      const marked = shuffle([end, ...cells], random).map((cell, position) => ({ cell, letter: letters[position] }));
      const correct = marked.find((mark) => mark.cell === end)!;
      return {
        ...base,
        prompt: "Dove arriva il robot?",
        instruction: "Segui il programma con il dito, una freccia alla volta: i numeri dicono quanti passi fare.",
        board: { ...board, marks: marked },
        program,
        options: marked
          .sort((a, b) => a.letter.localeCompare(b.letter))
          .map((mark) => ({ id: mark.letter, label: `Casella ${mark.letter}` })),
        answer: correct.letter,
        explanation: `${route}: arriva alla casella ${correct.letter}.`,
      };
    }

    if (type === "which") {
      const wrong = shuffle(mutations(program), random).filter((other) => runProgram(board, other) !== end);
      const unique: Step[][] = [];
      for (const other of wrong) {
        if (!unique.some((existing) => sameProgram(existing, other))) unique.push(other);
        if (unique.length === 3) break;
      }
      if (unique.length < 3) continue;
      const options = shuffle([program, ...unique], random).map((other, position) => ({
        id: `o${position + 1}`,
        label: programLabel(other),
        program: other,
      }));
      return {
        ...base,
        prompt: "Quale programma porta il robot alla stella?",
        instruction: "Prova ogni programma con il dito. Attenzione: il robot non può passare sui sassi né uscire dalla griglia.",
        board: { ...board, target: end },
        options,
        answer: options.find((option) => sameProgram(option.program!, program))!.id,
        explanation: `${route}: così arriva alla stella senza toccare i sassi.`,
      };
    }

    // "missing": manca la direzione di una freccia.
    const blank = randomInt(0, program.length - 1, random);
    const working = DIRECTIONS.filter(
      (direction) =>
        runProgram(
          board,
          program.map((step, position) => (position === blank ? { ...step, direction } : step)),
        ) === end,
    );
    if (working.length !== 1) continue;
    const step = program[blank];
    const options = DIRECTIONS.map((direction) => ({
      id: direction,
      label: stepLabel({ direction, times: step.times }),
      step: { direction, times: step.times },
    }));
    return {
      ...base,
      prompt: "Quale freccia manca?",
      instruction: "Nel programma manca una freccia. Quale porta il robot fino alla stella?",
      board: { ...board, target: end },
      program,
      programBlank: blank,
      options,
      answer: step.direction,
      explanation: `La freccia giusta è ${directionNames[step.direction].where}. ${route}.`,
    };
  }
  throw new Error("Impossibile creare il percorso");
}

/* ------------------------------------------------------------------ */
/* Le bilance                                                         */
/* ------------------------------------------------------------------ */

function createScales(gameId: LogicGameId, index: number, random: () => number): Question {
  const type = pick(["order", "order", "exchange", "single"] as const, random);
  const kinds = pickMany(SHAPES, 4, random);
  const colors = pickMany(COLORS, 4, random);
  const items = kinds.map((kind, position) => shapeTile(kind, colors[position]));
  const name = (tile: Tile) => shapeName(tile.shape!);
  const base = { id: uniqueId("scales", index), gameId, kind: "scales" as const };

  if (type === "order") {
    const count = random() < 0.5 ? 3 : 4;
    // items[0] è il più pesante, poi in ordine. Le bilance confrontano vicini, in ordine sparso.
    const chain = items.slice(0, count);
    const scales: Scale[] = shuffle(
      chain.slice(0, -1).map((heavy, position) => {
        const light = chain[position + 1];
        return random() < 0.5
          ? { left: [heavy], right: [light], tilt: "left" as const }
          : { left: [light], right: [heavy], tilt: "right" as const };
      }),
      random,
    );
    const heaviest = random() < 0.5;
    const correct = heaviest ? chain[0] : chain[count - 1];
    const options = shuffle(chain, random).map((tile, position) => ({ id: `o${position + 1}`, label: name(tile), tile }));
    const order = chain.map(name).join(", poi ");
    return {
      ...base,
      prompt: heaviest ? "Chi pesa di più?" : "Chi pesa di meno?",
      instruction: "Il piatto più pesante va giù. Confronta le bilance tra loro.",
      scales,
      options,
      answer: options.find((option) => tileKey(option.tile!) === tileKey(correct))!.id,
      explanation: `Dal più pesante al più leggero: ${order}. Quindi ${heaviest ? "il più pesante" : "il più leggero"} è ${article(correct.shape!.kind)} ${name(correct)}.`,
    };
  }

  const [big, middle, small] = items;
  if (type === "single") {
    const ratio = randomInt(2, 3, random);
    const many = randomInt(2, 4, random);
    const correct = ratio * many;
    const scales: Scale[] = [{ left: [big], right: Array.from({ length: ratio }, () => small), tilt: "even" }];
    return {
      ...base,
      prompt: `Quanti ${shapePluralNames[small.shape!.kind as BasicShape]} pesano come ${many} ${shapePluralNames[big.shape!.kind as BasicShape]}?`,
      instruction: "La bilancia è in equilibrio: i due piatti pesano uguale.",
      scales,
      options: numberOptions(correct, [ratio + many, correct + ratio, correct - 1, correct + 1], random),
      answer: String(correct),
      explanation: `Ogni ${shapeNames[big.shape!.kind]} pesa come ${ratio} ${shapePluralNames[small.shape!.kind as BasicShape]}. Con ${many} ${shapePluralNames[big.shape!.kind as BasicShape]} ne servono ${many} × ${ratio} = ${correct}.`,
    };
  }

  const first = randomInt(2, 3, random);
  const second = randomInt(2, 3, random);
  const correct = first * second;
  const scales: Scale[] = shuffle<Scale>(
    [
      { left: [big], right: Array.from({ length: first }, () => middle), tilt: "even" },
      { left: [middle], right: Array.from({ length: second }, () => small), tilt: "even" },
    ],
    random,
  );
  const plural = (tile: Tile) => shapePluralNames[tile.shape!.kind as BasicShape];
  return {
    ...base,
    prompt: `Quanti ${plural(small)} pesano come 1 ${shapeNames[big.shape!.kind]}?`,
    instruction: "Le bilance sono in equilibrio. Usa la prima per capire la seconda!",
    scales,
    options: numberOptions(correct, [first + second, correct + 1, correct - 1, correct + 2], random),
    answer: String(correct),
    explanation: `1 ${shapeNames[big.shape!.kind]} pesa come ${first} ${plural(middle)}, e ogni ${shapeNames[middle.shape!.kind]} pesa come ${second} ${plural(small)}. Quindi servono ${first} × ${second} = ${correct} ${plural(small)}.`,
  };
}

function numberOptions(correct: number, candidates: readonly number[], random: () => number): Option[] {
  const values = [correct];
  for (const value of [...candidates, correct + 3, correct - 2, correct + 4]) {
    if (value > 0 && !values.includes(value)) values.push(value);
    if (values.length === 4) break;
  }
  return shuffle(values, random).map((value) => ({ id: String(value), label: String(value), tile: { text: String(value) } }));
}

/* ------------------------------------------------------------------ */
/* Il round                                                           */
/* ------------------------------------------------------------------ */

const creators: Record<LogicKind, (gameId: LogicGameId, index: number, random: () => number) => Question> = {
  patterns: createPattern,
  "odd-one-out": createOddOneOut,
  matrices: createMatrix,
  riddles: createRiddle,
  robot: createRobot,
  scales: createScales,
};

export function createQuestion(
  kind: LogicKind,
  index: number,
  random: () => number = Math.random,
  gameId: LogicGameId = kind,
): Question {
  return creators[kind](gameId, index, random);
}

export function createRound(
  gameId: LogicGameId,
  config: RoundConfig = {},
  previous?: Round,
  random: () => number = Math.random,
): Round {
  if (!getGame(gameId)) throw new Error("Gioco non valido.");
  const length = Math.min(20, Math.max(4, Math.floor(config.roundLength ?? ROUND_LENGTH)));
  const chosen = KINDS.filter((kind) => config.kinds?.includes(kind));
  const pool = gameId === "mixed" && chosen.length >= 2 ? chosen : KINDS;
  const order = shuffle(pool, random);
  const kinds: LogicKind[] = Array.from({ length }, (_, index) => (gameId === "mixed" ? order[index % order.length] : gameId));
  const questions = kinds.map((kind, index) => creators[kind](gameId, index, random));

  if (previous?.gameId === gameId && questions.length > 1 && questions[0].explanation === previous.questions[0]?.explanation) {
    [questions[0], questions[1]] = [questions[1], questions[0]];
  }

  return {
    id: `round-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    gameId,
    questions,
    answers: [],
    roundLength: length,
    ...(gameId === "mixed" ? { kinds: [...pool] } : {}),
  };
}

export function recordAnswer(round: Round, selected: string): Round {
  const question = round.questions[round.answers.length];
  if (!question || !question.options.some((option) => option.id === selected)) {
    throw new Error("Risposta non valida per la domanda corrente.");
  }
  return { ...round, answers: [...round.answers, { question, selected, correct: selected === question.answer }] };
}

export function scoreRound(answers: readonly Answer[]): number {
  return answers.filter((answer) => answer.correct).length;
}

export function optionById(question: Question, id: string): Option | undefined {
  return question.options.find((option) => option.id === id);
}

export function selectedOptionLabel(question: Question, selected: string): string {
  return optionById(question, selected)?.label ?? selected;
}
