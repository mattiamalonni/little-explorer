import { between, pick, shuffle } from "./random.ts";

/**
 * I problemi: una storia con due dati e una domanda. Prima si sceglie l'operazione, poi il risultato.
 * Lo schema (a barre o a gruppi) aiuta a capire quale operazione serve.
 */
export const PROBLEM_OPERATIONS = ["addition", "subtraction", "multiplication"] as const;
export type ProblemOperation = (typeof PROBLEM_OPERATIONS)[number];

/**
 * - join: due parti si uniscono, si cerca il tutto (a + b);
 * - take: dal tutto se ne va una parte, si cerca quello che resta (a − b);
 * - missing: si conosce il tutto e una parte, si cerca quanto manca (a − b);
 * - groups: a gruppi uguali da b, si cerca il totale (a × b).
 */
export type ProblemSchema = "join" | "take" | "missing" | "groups";
export const PROBLEM_SCHEMAS: readonly ProblemSchema[] = ["join", "take", "missing", "groups"];

export const schemaOperation: Record<ProblemSchema, ProblemOperation> = {
  join: "addition",
  take: "subtraction",
  missing: "subtraction",
  groups: "multiplication",
};

export type WordProblemQuestion = {
  kind: "word-problem";
  id: string;
  schema: ProblemSchema;
  /** Le frasi con i dati, nell'ordine della storia. */
  facts: string[];
  /** La domanda del problema. */
  ask: string;
  /** Cosa si conta ("figurine"), per lo schema e la risposta. */
  unit: string;
  /** Nei problemi a gruppi: come si chiamano i gruppi ("scatole"). */
  group?: string;
  a: number;
  b: number;
  /** [indice in PROBLEM_OPERATIONS, numero]: l'operazione giusta e il suo risultato. */
  result: number[];
  options: number[];
};

type Item = { name: string; feminine: boolean };
const ITEMS: readonly Item[] = [
  { name: "figurine", feminine: true },
  { name: "biglie", feminine: true },
  { name: "conchiglie", feminine: true },
  { name: "caramelle", feminine: true },
  { name: "matite", feminine: true },
  { name: "adesivi", feminine: false },
  { name: "pastelli", feminine: false },
  { name: "palloncini", feminine: false },
  { name: "biscotti", feminine: false },
  { name: "bottoni", feminine: false },
];
const NAMES = ["Luca", "Sara", "Marta", "Leo", "Giulia", "Tommaso", "Emma", "Pietro", "Sofia", "Nina", "Davide", "Anna"];

type StoryParts = { name: string; friend: string; item: Item; a: number; b: number };
type Story = { facts: string[]; ask: string; unit: string; group?: string };
type Template = (parts: StoryParts) => Story;

const howMany = (item: Item) => (item.feminine ? "Quante" : "Quanti");
const others = (item: Item) => (item.feminine ? "altre" : "altri");

const templates: Record<ProblemSchema, readonly Template[]> = {
  join: [
    ({ name, friend, item, a, b }) => ({
      facts: [`${name} ha ${a} ${item.name}.`, `${friend} gliene regala ${others(item)} ${b}.`],
      ask: `${howMany(item)} ${item.name} ha adesso ${name}?`,
      unit: item.name,
    }),
    ({ name, item, a, b }) => ({
      facts: [`Sul tavolo ci sono ${a} ${item.name}.`, `${name} ne aggiunge ${others(item)} ${b}.`],
      ask: `${howMany(item)} ${item.name} ci sono adesso sul tavolo?`,
      unit: item.name,
    }),
    ({ item, a, b }) => ({
      facts: [`Nella scatola rossa ci sono ${a} ${item.name}.`, `Nella scatola blu ce ne sono ${b}.`],
      ask: `${howMany(item)} ${item.name} ci sono in tutto?`,
      unit: item.name,
    }),
    ({ a, b }) => ({
      facts: [`Al parco giocano ${a} bambini.`, `Poi ne arrivano altri ${b}.`],
      ask: "Quanti bambini giocano adesso al parco?",
      unit: "bambini",
    }),
  ],
  take: [
    ({ name, friend, item, a, b }) => ({
      facts: [`${name} ha ${a} ${item.name}.`, `Ne regala ${b} a ${friend}.`],
      ask: `${howMany(item)} ${item.name} ha ancora ${name}?`,
      unit: item.name,
    }),
    ({ a, b }) => ({
      facts: [`Sull’albero ci sono ${a} uccellini.`, `Ne volano via ${b}.`],
      ask: "Quanti uccellini restano sull’albero?",
      unit: "uccellini",
    }),
    ({ a, b }) => ({
      facts: [`Sul pullman ci sono ${a} passeggeri.`, `Alla fermata ne scendono ${b}.`],
      ask: "Quanti passeggeri restano sul pullman?",
      unit: "passeggeri",
    }),
    ({ name, item, a, b }) => ({
      facts: [`Nel barattolo ci sono ${a} ${item.name}.`, `${name} ne prende ${b}.`],
      ask: `${howMany(item)} ${item.name} restano nel barattolo?`,
      unit: item.name,
    }),
  ],
  missing: [
    ({ name, item, a, b }) => ({
      facts: [`${name} vuole raccogliere ${a} ${item.name}.`, `Ne ha già ${b}.`],
      ask: `${howMany(item)} ${item.name} mancano ancora?`,
      unit: item.name,
    }),
    ({ name, a, b }) => ({
      facts: [`L’album ha ${a} spazi per le figurine.`, `${name} ne ha già riempiti ${b}.`],
      ask: "Quanti spazi sono ancora vuoti?",
      unit: "spazi",
    }),
    ({ name, a, b }) => ({
      facts: [`Il libro di ${name} ha ${a} pagine.`, `${name} ne ha già lette ${b}.`],
      ask: "Quante pagine deve ancora leggere?",
      unit: "pagine",
    }),
    ({ a, b }) => ({
      facts: [`Per la festa servono ${a} sedie.`, `In sala ce ne sono solo ${b}.`],
      ask: "Quante sedie bisogna ancora portare?",
      unit: "sedie",
    }),
  ],
  groups: [
    ({ item, a, b }) => ({
      facts: [`Ci sono ${a} scatole.`, `In ogni scatola ci sono ${b} ${item.name}.`],
      ask: `${howMany(item)} ${item.name} ci sono in tutto?`,
      unit: item.name,
      group: "scatole",
    }),
    ({ name, item, a, b }) => ({
      facts: [`${name} prepara ${a} sacchetti.`, `In ogni sacchetto mette ${b} ${item.name}.`],
      ask: `${howMany(item)} ${item.name} mette in tutto?`,
      unit: item.name,
      group: "sacchetti",
    }),
    ({ a, b }) => ({
      facts: [`Sul prato ci sono ${a} coccinelle.`, `Ogni coccinella ha ${b} puntini.`],
      ask: "Quanti puntini ci sono in tutto?",
      unit: "puntini",
      group: "coccinelle",
    }),
    ({ a, b }) => ({
      facts: [`Nell’orto ci sono ${a} file di piantine.`, `In ogni fila ci sono ${b} piantine.`],
      ask: "Quante piantine ci sono in tutto?",
      unit: "piantine",
      group: "file",
    }),
  ],
};

export function problemValue(operation: ProblemOperation, a: number, b: number): number {
  if (operation === "addition") return a + b;
  if (operation === "subtraction") return a - b;
  return a * b;
}

/** I due numeri del problema, nell'ordine dell'operazione giusta. Sempre almeno 2, risultato almeno 1. */
function problemNumbers(schema: ProblemSchema, limit: number, random: () => number): [number, number] {
  const big = limit > 20;
  if (schema === "groups") {
    if (!big) {
      const a = between(2, 5, random);
      return [a, between(2, Math.min(5, Math.floor(20 / a)), random)];
    }
    return [between(2, 10, random), between(2, 10, random)];
  }
  if (schema === "join") {
    const a = between(big ? 10 : 2, limit - (big ? 10 : 2), random);
    return [a, between(2, limit - a, random)];
  }
  // take e missing: a è il tutto, b la parte che si toglie o che c'è già.
  const a = between(big ? 20 : 5, limit, random);
  return [a, between(2, a - (big ? 5 : 1), random)];
}

/** Tre risposte sbagliate ma sensate: prima i risultati delle altre operazioni, poi i numeri vicini. */
function problemDistractors(a: number, b: number, value: number, limit: number, random: () => number): number[] {
  const usable = (candidate: number, seen: number[]) =>
    Number.isInteger(candidate) && candidate >= 0 && candidate <= limit * 2 && candidate !== value && !seen.includes(candidate);
  const chosen: number[] = [];
  for (const candidate of shuffle(
    PROBLEM_OPERATIONS.map((operation) => problemValue(operation, a, b)),
    random,
  )) {
    if (chosen.length < 2 && usable(candidate, chosen)) chosen.push(candidate);
  }
  const near = shuffle([value + 1, value - 1, value + 2, value - 2, value + 10, value - 10], random);
  for (const candidate of near) {
    if (chosen.length < 3 && usable(candidate, chosen)) chosen.push(candidate);
  }
  return chosen;
}

function createWordProblem(schema: ProblemSchema, limit: number, random: () => number): WordProblemQuestion {
  const [a, b] = problemNumbers(schema, limit, random);
  const templateIndex = Math.floor(random() * templates[schema].length);
  const [name, friend] = pick(NAMES, 2, random);
  const item = ITEMS[Math.floor(random() * ITEMS.length)];
  const story = templates[schema][templateIndex]({ name, friend, item, a, b });
  const operation = schemaOperation[schema];
  const value = problemValue(operation, a, b);
  return {
    kind: "word-problem",
    id: `problem-${schema}-${templateIndex}-${a}-${b}`,
    schema,
    ...story,
    a,
    b,
    result: [PROBLEM_OPERATIONS.indexOf(operation), value],
    options: shuffle([value, ...problemDistractors(a, b, value, limit, random)], random),
  };
}

/** Le quattro storie a turno (addizioni, sottrazioni e moltiplicazioni), senza ripetere lo stesso problema. */
export function createWordProblemQuestions(limit: number, length: number, random: () => number): WordProblemQuestion[] {
  const order = shuffle(PROBLEM_SCHEMAS, random);
  const questions: WordProblemQuestion[] = [];
  const seen = new Set<string>();
  for (let attempt = 0; questions.length < length && attempt < length * 30; attempt++) {
    const problem = createWordProblem(order[questions.length % order.length], limit, random);
    if (seen.has(problem.id)) continue;
    seen.add(problem.id);
    questions.push(problem);
  }
  return shuffle(questions, random);
}
