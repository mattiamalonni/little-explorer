import type { ReviewInfo } from "@/features/gamification/lib/review";
import { pick, shuffle } from "./random.ts";
import { PROBLEM_OPERATIONS, createWordProblemQuestions, type WordProblemQuestion } from "./word-problems.ts";

export type { WordProblemQuestion } from "./word-problems.ts";
export type Operation = "addition" | "subtraction" | "multiplication" | "division";
export type GameId = Operation | "mixed" | "all" | "doubles-halves" | "ordering" | "place-value" | "chains" | "word-problems";
export type Limit = 10 | 20 | 100;
/** Il livello scelto prima di giocare: il limite dei numeri o, per le catene, quale catena. */
export type Level = { value: number; label: string };
export type Game = {
  id: GameId;
  title: string;
  subtitle: string;
  description: string;
  example: string[];
  /** Vuoto se il gioco non ha livelli da scegliere. */
  levels: readonly Level[];
  defaultLevel: number;
  /** La domanda prima della scelta del livello. */
  levelLegend?: string;
  levelNote?: string;
};

export const ROUND_LENGTH = 6;
export const limits: Limit[] = [10, 20, 100];
/** Le catene: del 2, del 3 o tutte e due insieme. */
export const CHAIN_STEPS = [2, 3] as const;
export type ChainStep = (typeof CHAIN_STEPS)[number];
export const CHAINS_BOTH = 23;
/** Quanti anelli ha ogni catena: da 0 a 10 volte il passo. */
const CHAIN_LENGTH = 11;
/** Quanti numeri mettere in ordine. */
const ORDER_COUNT = 5;

const limitLevels: Level[] = limits.map((value) => ({ value, label: `Entro ${value}` }));
const operationLevels = { levels: limitLevels, defaultLevel: 10 };
export const OPERATIONS: Operation[] = ["addition", "subtraction", "multiplication", "division"];
export const games: Game[] = [
  {
    id: "addition",
    title: "Mettiamo insieme!",
    subtitle: "Addizioni",
    description: "Unisci i numeri e scopri quanto fanno.",
    example: ["3", "+", "2"],
    ...operationLevels,
  },
  {
    id: "subtraction",
    title: "Quanto rimane?",
    subtitle: "Sottrazioni",
    description: "Togli un pezzetto, trova quello che resta.",
    example: ["8", "\u2212", "3"],
    ...operationLevels,
  },
  {
    id: "multiplication",
    title: "Quante volte?",
    subtitle: "Moltiplicazioni",
    description: "Raggruppa i numeri e scopri quanti sono in tutto.",
    example: ["3", "\u00d7", "4"],
    ...operationLevels,
  },
  {
    id: "division",
    title: "In parti uguali",
    subtitle: "Divisioni",
    description: "Distribuisci gli oggetti e scopri quanto tocca a ciascuno.",
    example: ["12", "\u00f7", "3"],
    ...operationLevels,
  },
  {
    id: "doubles-halves",
    title: "Doppio o met\u00e0?",
    subtitle: "Doppio e met\u00e0",
    description: "Raddoppia un numero o dividilo in due parti uguali.",
    example: ["4", "+", "4"],
    ...operationLevels,
  },
  {
    id: "mixed",
    title: "Un po\u2019 pi\u00f9, un po\u2019 meno!",
    subtitle: "Modalit\u00e0 mista",
    description: "Tre addizioni e tre sottrazioni, tutte mescolate.",
    example: ["+", "?", "\u2212"],
    ...operationLevels,
  },
  {
    id: "all",
    title: "Tutti insieme!",
    subtitle: "Tutte le operazioni",
    description: "Addizioni, sottrazioni, moltiplicazioni e divisioni in un unico gioco.",
    example: ["+", "\u00d7", "\u00f7"],
    ...operationLevels,
  },
  {
    id: "ordering",
    title: "Chi viene prima?",
    subtitle: "In ordine",
    description: "Metti i numeri in fila, dal pi\u00f9 piccolo al pi\u00f9 grande o al contrario.",
    example: ["3", "<", "8"],
    levels: [
      { value: 20, label: "Entro 20" },
      { value: 100, label: "Entro 100" },
    ],
    defaultLevel: 100,
  },
  {
    id: "place-value",
    title: "Decine e unit\u00e0",
    subtitle: "Decine e unit\u00e0",
    description: "Scomponi un numero in decine e unit\u00e0, o ricomponilo.",
    example: ["50", "+", "3"],
    levels: [],
    defaultLevel: 100,
  },
  {
    id: "chains",
    title: "Le catene dei numeri",
    subtitle: "Catene del 2 e del 3",
    description: "Completa la catena con i numeri che mancano.",
    example: ["2", "4", "?"],
    levels: [
      { value: 2, label: "Catena del 2" },
      { value: 3, label: "Catena del 3" },
      { value: CHAINS_BOTH, label: "Tutte e due" },
    ],
    defaultLevel: CHAINS_BOTH,
    levelLegend: "Quale catena ripassiamo?",
    levelNote: "Da 0 a 20 con il 2, da 0 a 30 con il 3.",
  },
  {
    id: "word-problems",
    title: "Risolvi il problema!",
    subtitle: "Problemi",
    description: "Leggi la storia, disegna lo schema e scegli l\u2019operazione giusta.",
    example: ["+", "\u2212", "\u00d7"],
    levels: [
      { value: 20, label: "Entro 20" },
      { value: 100, label: "Entro 100" },
    ],
    defaultLevel: 20,
    levelNote: "Addizioni, sottrazioni e moltiplicazioni dentro piccole storie.",
  },
];

export type Problem = {
  id: string;
  a: number;
  b: number;
  gameId: Operation;
  result: number;
};
/** Le operazioni: i round salvati prima dei nuovi giochi non hanno `kind`. */
export type OperationQuestion = Problem & { kind?: "operation"; options: number[] };
/** "53 sono 5 da e 3 u" (split) o "5 da e 3 u fanno 53" (compose). Le opzioni sono sempre numeri. */
export type PlaceValueQuestion = {
  kind: "place-value";
  id: string;
  mode: "split" | "compose";
  result: number;
  options: number[];
};
/** Le opzioni sono i numeri da mettere in fila, `result` la fila giusta. */
export type OrderQuestion = {
  kind: "order";
  id: string;
  direction: "up" | "down";
  result: number[];
  options: number[];
};
/** `blanks` sono le posizioni vuote della catena, `result` i numeri che ci vanno, `options` le tessere. */
export type ChainQuestion = {
  kind: "chain";
  id: string;
  step: ChainStep;
  values: number[];
  blanks: number[];
  result: number[];
  options: number[];
};
export type Question = OperationQuestion | PlaceValueQuestion | OrderQuestion | ChainQuestion | WordProblemQuestion;
export type Selection = number | number[];
export type Answer = { question: Question; selected: Selection };
export type Round = {
  id: string;
  gameId: GameId;
  /** Il livello scelto: il limite dei numeri o la catena. */
  limit: number;
  questions: Question[];
  answers: Answer[];
  /** Presente solo nei round di ripasso degli errori. */
  review?: ReviewInfo;
};

const operationsByGame: Record<GameId, readonly Operation[]> = {
  addition: ["addition"],
  subtraction: ["subtraction"],
  multiplication: ["multiplication"],
  division: ["division"],
  "doubles-halves": ["addition", "division"],
  mixed: ["addition", "subtraction"],
  all: OPERATIONS,
  ordering: [],
  "place-value": [],
  chains: [],
  "word-problems": [],
};

const operationSigns: Record<Operation, string> = {
  addition: "+",
  subtraction: "\u2212",
  multiplication: "\u00d7",
  division: "\u00f7",
};

const operationWords: Record<Operation, string> = {
  addition: "pi\u00f9",
  subtraction: "meno",
  multiplication: "per",
  division: "diviso",
};

export function getGame(id: string) {
  return games.find((game) => game.id === id);
}

export function levelLabel(game: Game, value: number): string | null {
  return game.levels.find((level) => level.value === value)?.label ?? null;
}

export function isOperationQuestion(question: Question): question is OperationQuestion {
  return question.kind === undefined || question.kind === "operation";
}

export function operationSign(operation: Operation): string {
  return operationSigns[operation];
}

function pickRoundProblems(
  problems: readonly Problem[],
  count: number,
  random: () => number,
  preferNonTrivial = false,
): Problem[] {
  if (!preferNonTrivial) return pick(problems, count, random);

  const preferred = problems.filter((problem) => problem.a > 1 && problem.b > 1 && problem.result > 1);
  const selected = pick(preferred, Math.min(count, preferred.length), random);
  const selectedIds = new Set(selected.map((problem) => problem.id));
  return shuffle(
    [
      ...selected,
      ...pick(
        problems.filter((problem) => !selectedIds.has(problem.id)),
        count - selected.length,
        random,
      ),
    ],
    random,
  );
}

function createOperationProblems(operation: Operation, limit: Limit): Problem[] {
  const problems: Problem[] = [];

  if (operation === "multiplication" || operation === "division") {
    const maxFactor = Math.min(limit, 10);
    for (let first = 1; first <= maxFactor; first++) {
      const secondLimit = operation === "multiplication" ? first : maxFactor;
      for (let second = 1; second <= secondLimit; second++) {
        if (operation === "multiplication") {
          const result = first * second;
          if (result <= limit) {
            problems.push({
              id: `multiplication-${first}-${second}`,
              a: first,
              b: second,
              gameId: operation,
              result,
            });
          }
        } else {
          const dividend = first * second;
          if (dividend <= limit) {
            problems.push({
              id: `division-${dividend}-${first}`,
              a: dividend,
              b: first,
              gameId: operation,
              result: second,
            });
          }
        }
      }
    }
    return problems;
  }

  for (let a = 1; a <= limit; a++) {
    for (let b = 1; b <= a; b++) {
      const result = operation === "addition" ? a + b : a - b;
      if (result <= limit) {
        problems.push({ id: `${operation}-${a}-${b}`, a, b, gameId: operation, result });
      }
    }
  }
  return problems;
}

function createDoubleAndHalfProblems(limit: Limit): Problem[] {
  const problems: Problem[] = [];
  for (let value = 1; value * 2 <= limit; value++) {
    problems.push({ id: `double-${value}`, a: value, b: value, gameId: "addition", result: value * 2 });
    problems.push({ id: `half-${value * 2}`, a: value * 2, b: 2, gameId: "division", result: value });
  }
  return problems;
}

export function createProblems(gameId: GameId, limit: Limit): Problem[] {
  if (!getGame(gameId) || !limits.includes(limit) || operationsByGame[gameId].length === 0) {
    throw new Error("Gioco o livello non valido.");
  }
  if (gameId === "doubles-halves") {
    return createDoubleAndHalfProblems(limit);
  }
  return operationsByGame[gameId].flatMap((operation) => createOperationProblems(operation, limit));
}

export type RoundOptions = {
  length?: number;
};

function roundLength(options: RoundOptions): number {
  return Math.min(20, Math.max(1, Math.floor(options.length ?? ROUND_LENGTH)));
}

function newRoundId(): string {
  return `round-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Tre numeri sbagliati ma plausibili per "decine e unità": cifre scambiate, decina o unità vicine, la somma delle cifre. */
function placeValueDistractors(value: number, random: () => number): number[] {
  const tens = Math.floor(value / 10);
  const units = value % 10;
  const swapped = units * 10 + tens;
  const near = [tens * 10 + units + 1, tens * 10 + units - 1, (tens + 1) * 10 + units, (tens - 1) * 10 + units, tens + units];
  const valid = (candidate: number) => candidate >= 0 && candidate <= 99 && candidate !== value;
  const first = valid(swapped) ? [swapped] : [];
  const rest = shuffle(
    Array.from(new Set(near)).filter((candidate) => valid(candidate) && !first.includes(candidate)),
    random,
  );
  return [...first, ...rest].slice(0, 3);
}

/** Metà domande per scomporre, metà per comporre: numeri da 10 a 99, senza ripetizioni. */
function createPlaceValueQuestions(length: number, random: () => number): PlaceValueQuestion[] {
  const numbers = pick(
    Array.from({ length: 90 }, (_, index) => index + 10),
    length,
    random,
  );
  const modes = shuffle(
    numbers.map((_, index) => (index % 2 === 0 ? "split" : "compose") as PlaceValueQuestion["mode"]),
    random,
  );
  return numbers.map((value, index) => ({
    kind: "place-value",
    id: `place-value-${modes[index]}-${value}`,
    mode: modes[index],
    result: value,
    options: shuffle([value, ...placeValueDistractors(value, random)], random),
  }));
}

/** Cinque numeri diversi entro il limite; entro 100 almeno due hanno le stesse decine, per guardare le unità. */
function orderNumbers(limit: number, random: () => number): number[] {
  const chosen = new Set<number>();
  if (limit > 20) {
    const tens = 1 + Math.floor(random() * 9);
    for (const units of pick([...Array(10).keys()], 2, random)) chosen.add(tens * 10 + units);
  }
  const all = Array.from({ length: limit + 1 }, (_, index) => index);
  for (const value of shuffle(all, random)) {
    if (chosen.size >= ORDER_COUNT) break;
    chosen.add(value);
  }
  return [...chosen];
}

function createOrderQuestions(limit: number, length: number, random: () => number): OrderQuestion[] {
  const directions = shuffle(
    Array.from({ length }, (_, index) => (index % 2 === 0 ? "up" : "down") as OrderQuestion["direction"]),
    random,
  );
  return directions.map((direction, index) => {
    const numbers = orderNumbers(limit, random);
    const sorted = [...numbers].sort((a, b) => (direction === "up" ? a - b : b - a));
    return {
      kind: "order",
      id: `order-${direction}-${index}-${sorted.join("-")}`,
      direction,
      result: sorted,
      options: shuffle(numbers, random),
    };
  });
}

/** Una catena con 3-5 buchi (mai lo 0, da cui si parte) e due tessere in più che non ci stanno. */
function createChain(step: ChainStep, random: () => number): ChainQuestion {
  const values = Array.from({ length: CHAIN_LENGTH }, (_, index) => index * step);
  const blankCount = 3 + Math.floor(random() * 3);
  const blanks = pick(
    Array.from({ length: CHAIN_LENGTH - 1 }, (_, index) => index + 1),
    blankCount,
    random,
  ).sort((a, b) => a - b);
  const result = blanks.map((index) => values[index]);
  const outsiders = Array.from({ length: values[CHAIN_LENGTH - 1] }, (_, index) => index + 1).filter(
    (value) => value % step !== 0,
  );
  return {
    kind: "chain",
    id: `chain-${step}-${blanks.join("-")}`,
    step,
    values,
    blanks,
    result,
    options: shuffle([...result, ...pick(outsiders, 2, random)], random),
  };
}

function createChainQuestions(level: number, length: number, random: () => number): ChainQuestion[] {
  const steps: ChainStep[] = level === CHAINS_BOTH ? [...CHAIN_STEPS] : [level as ChainStep];
  const questions: ChainQuestion[] = [];
  const seen = new Set<string>();
  for (let attempt = 0; questions.length < length && attempt < length * 20; attempt++) {
    const chain = createChain(steps[questions.length % steps.length], random);
    if (seen.has(chain.id)) continue;
    seen.add(chain.id);
    questions.push(chain);
  }
  return shuffle(questions, random);
}

function avoidRepeatedStart<Item extends { id: string }>(pool: Item[], gameId: GameId, limit: number, previous?: Round) {
  if (pool.length > 1 && previous?.gameId === gameId && previous.limit === limit && pool[0].id === previous.questions[0]?.id) {
    [pool[0], pool[1]] = [pool[1], pool[0]];
  }
}

export function createRound(
  gameId: GameId,
  limit: number,
  options: RoundOptions = {},
  previous?: Round,
  random: () => number = Math.random,
): Round {
  const game = getGame(gameId);
  if (!game || (game.levels.length > 0 && !game.levels.some((level) => level.value === limit))) {
    throw new Error("Gioco o livello non valido.");
  }
  const length = roundLength(options);
  if (gameId === "ordering" || gameId === "place-value" || gameId === "chains" || gameId === "word-problems") {
    const questions: Question[] =
      gameId === "ordering"
        ? createOrderQuestions(limit, length, random)
        : gameId === "place-value"
          ? createPlaceValueQuestions(length, random)
          : gameId === "chains"
            ? createChainQuestions(limit, length, random)
            : createWordProblemQuestions(limit, length, random);
    avoidRepeatedStart(questions, gameId, limit, previous);
    return { id: newRoundId(), gameId, limit, questions, answers: [] };
  }

  const problems = createProblems(gameId, limit as Limit);
  let pool: Problem[];

  if (gameId === "mixed") {
    const additionCount = Math.ceil(length / 2);
    const subtractionCount = length - additionCount;
    pool = shuffle(
      [
        ...pick(
          problems.filter((problem) => problem.gameId === "addition"),
          additionCount,
          random,
        ),
        ...pick(
          problems.filter((problem) => problem.gameId === "subtraction"),
          subtractionCount,
          random,
        ),
      ],
      random,
    );
  } else if (gameId === "all") {
    const picks = OPERATIONS.flatMap((operation) =>
      pickRoundProblems(
        problems.filter((problem) => problem.gameId === operation),
        1,
        random,
        operation === "multiplication" || operation === "division",
      ),
    );
    const pickedIds = new Set(picks.map((problem) => problem.id));
    pool = shuffle(
      [
        ...picks,
        ...pick(
          problems.filter((problem) => !pickedIds.has(problem.id)),
          Math.max(0, length - picks.length),
          random,
        ),
      ],
      random,
    );
  } else {
    pool = pickRoundProblems(problems, length, random, gameId === "multiplication" || gameId === "division");
  }

  avoidRepeatedStart(pool, gameId, limit, previous);

  const questions = pool.slice(0, length).map((problem): OperationQuestion => {
    const nearby = Array.from({ length: limit + 1 }, (_, index) => index).filter(
      (value) => value !== problem.result && Math.abs(value - problem.result) <= 10,
    );
    const distractors = shuffle(nearby, random).slice(0, 3);
    return {
      ...problem,
      kind: "operation",
      options: shuffle([problem.result, ...distractors], random),
    };
  });
  return {
    id: newRoundId(),
    gameId,
    limit,
    questions,
    answers: [],
  };
}

function validSelection(question: Question, selected: Selection): boolean {
  if (question.kind === "order") {
    if (!Array.isArray(selected) || selected.length !== question.options.length) return false;
    const rest = [...question.options];
    return selected.every((value) => {
      const index = rest.indexOf(value);
      if (index < 0) return false;
      rest.splice(index, 1);
      return true;
    });
  }
  if (question.kind === "chain") {
    return (
      Array.isArray(selected) &&
      selected.length === question.blanks.length &&
      new Set(selected).size === selected.length &&
      selected.every((value) => question.options.includes(value))
    );
  }
  if (question.kind === "word-problem") {
    return (
      Array.isArray(selected) &&
      selected.length === 2 &&
      Number.isInteger(selected[0]) &&
      selected[0] >= 0 &&
      selected[0] < PROBLEM_OPERATIONS.length &&
      question.options.includes(selected[1])
    );
  }
  return typeof selected === "number" && question.options.includes(selected);
}

export function recordAnswer(round: Round, questionId: string, selected: Selection): Round {
  const question = round.questions[round.answers.length];
  if (!question || question.id !== questionId || !validSelection(question, selected)) {
    throw new Error("Risposta non valida per la domanda corrente.");
  }
  return { ...round, answers: [...round.answers, { question, selected }] };
}

function sameValues(a: Selection, b: Selection): boolean {
  if (typeof a === "number" || typeof b === "number") return a === b;
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

export function isCorrect({ question, selected }: Answer): boolean {
  return sameValues(question.result, selected);
}

export function scoreRound(answers: readonly Answer[]): number {
  return answers.filter(isCorrect).length;
}

/** "5 da e 3 u": come si scrive un numero in decine e unità. */
export function placeValueText(value: number, long = false): string {
  const tens = Math.floor(value / 10);
  const units = value % 10;
  if (!long) return `${tens} da e ${units} u`;
  return `${tens} ${tens === 1 ? "decina" : "decine"} e ${units} unit\u00e0`;
}

/** Il simbolo tra due numeri della fila: < dal più piccolo, > dal più grande. */
export function orderSign(direction: OrderQuestion["direction"]): string {
  return direction === "up" ? "<" : ">";
}

/** "12 − 5", con l'operazione indicata (di solito quella giusta, nel riepilogo quella scelta). */
export function problemEquation(question: WordProblemQuestion, operationIndex = question.result[0]): string {
  return `${question.a} ${operationSign(PROBLEM_OPERATIONS[operationIndex])} ${question.b}`;
}

/** La risposta giusta in una riga, per il riepilogo e il feedback. */
export function solutionText(question: Question): string {
  if (question.kind === "word-problem") return `${problemEquation(question)} = ${question.result[1]} ${question.unit}`;
  if (question.kind === "place-value") return `${question.result} = ${placeValueText(question.result)}`;
  if (question.kind === "order") return question.result.join(` ${orderSign(question.direction)} `);
  if (question.kind === "chain") return question.values.join(", ");
  return `${equation(question)} = ${question.result}`;
}

/** La risposta del bambino, scritta come la vede lui. */
export function selectionText(question: Question, selected: Selection): string {
  if (question.kind === "word-problem" && Array.isArray(selected)) {
    return `${problemEquation(question, selected[0])} = ${selected[1]}`;
  }
  if (Array.isArray(selected)) return selected.join(", ");
  if (question.kind === "place-value" && question.mode === "split") return placeValueText(selected);
  return String(selected);
}

/** Come si legge un'opzione: in "scomponi" i numeri diventano decine e unità. */
export function optionText(question: Question, option: number): string {
  return question.kind === "place-value" && question.mode === "split" ? placeValueText(option) : String(option);
}

export function spokenQuestion(question: Question): string {
  if (question.kind === "word-problem") return [...question.facts, question.ask].join(" ");
  if (question.kind === "place-value") {
    return question.mode === "split"
      ? `${question.result}. Quante decine e quante unit\u00e0?`
      : `${placeValueText(question.result, true)}. Che numero \u00e8?`;
  }
  if (question.kind === "order") {
    const way =
      question.direction === "up" ? "dal pi\u00f9 piccolo al pi\u00f9 grande" : "dal pi\u00f9 grande al pi\u00f9 piccolo";
    return `Metti in ordine ${way}: ${question.options.join(", ")}.`;
  }
  if (question.kind === "chain") return `Completa la catena del ${question.step}. Parti da 0 e vai avanti di ${question.step}.`;
  return spokenProblem(question);
}

/** Perché serve proprio quell'operazione, in una frase. */
export function problemReason(question: WordProblemQuestion): string {
  const { a, b } = question;
  if (question.schema === "join") return `Due parti si mettono insieme (${a} e ${b}): cerchi il tutto, quindi addizione.`;
  if (question.schema === "take") return `Parti da ${a} e ne vanno via ${b}: cerchi quello che resta, quindi sottrazione.`;
  if (question.schema === "missing") {
    return `Conosci il tutto (${a}) e la parte che c\u2019\u00e8 gi\u00e0 (${b}): la parte che manca si trova con la sottrazione.`;
  }
  return `${a} ${question.group ?? "gruppi"} uguali da ${b}: ripeti lo stesso numero, quindi moltiplicazione.`;
}

export function explainQuestion(question: Question): string {
  if (question.kind === "word-problem") return `${problemReason(question)} ${problemEquation(question)} = ${question.result[1]}.`;
  if (question.kind === "place-value") {
    const tens = Math.floor(question.result / 10);
    const units = question.result % 10;
    return question.mode === "split"
      ? `In ${question.result} la cifra a sinistra dice le decine (${tens}), quella a destra le unit\u00e0 (${units}): ${tens * 10} + ${units}.`
      : `${tens} ${tens === 1 ? "decina vale" : "decine valgono"} ${tens * 10}, pi\u00f9 ${units} unit\u00e0 fa ${question.result}.`;
  }
  if (question.kind === "order") {
    return "Guarda prima le decine: pi\u00f9 decine, numero pi\u00f9 grande. Se le decine sono uguali, guarda le unit\u00e0.";
  }
  if (question.kind === "chain") {
    return `Nella catena del ${question.step} ogni numero \u00e8 il precedente pi\u00f9 ${question.step}: ${question.values.slice(0, 4).join(", ")}\u2026`;
  }
  return explain(question, true);
}

export function equation(problem: Problem): string {
  return `${problem.a} ${operationSign(problem.gameId)} ${problem.b}`;
}

export function spokenProblem(problem: Problem): string {
  return `${problem.a} ${operationWords[problem.gameId]} ${problem.b}. Quanto fa?`;
}

export function calculationModel(problem: Problem) {
  const aTens = Math.floor(problem.a / 10);
  const aUnits = problem.a % 10;
  const bTens = Math.floor(problem.b / 10);
  const bUnits = problem.b % 10;
  const adding = problem.gameId === "addition";
  const exchange = !adding && aUnits < bUnits;
  const carry = adding && aUnits + bUnits >= 10;
  const workingTens = aTens - Number(exchange);
  const workingUnits = aUnits + (exchange ? 10 : 0);
  const resultTens = adding ? aTens + bTens + Number(carry) : workingTens - bTens;
  const resultUnits = adding ? (aUnits + bUnits) % 10 : workingUnits - bUnits;
  return {
    adding,
    aTens,
    aUnits,
    bTens,
    bUnits,
    exchange,
    carry,
    workingTens,
    workingUnits,
    resultTens,
    resultUnits,
  };
}

function repeatedAddition(groups: number, value: number): string {
  return Array.from({ length: groups }, () => value).join(" + ");
}

export function explain(problem: Problem, reveal = false): string {
  if (problem.gameId === "multiplication") {
    const groupLabel = problem.a === 1 ? "gruppo" : "gruppi";
    const repeated = repeatedAddition(problem.a, problem.b);
    return reveal
      ? `${problem.a} ${groupLabel} da ${problem.b}. ${repeated} = ${problem.result}.`
      : `${problem.a} ${groupLabel} da ${problem.b}. Somma un gruppo alla volta: quanti oggetti in tutto?`;
  }

  if (problem.gameId === "division") {
    const groupsLabel = problem.b === 1 ? "gruppo uguale" : "gruppi uguali";
    const items = problem.a === 1 ? "oggetto" : "oggetti";
    return reveal
      ? `Hai ${problem.a} ${items}. Dividi in ${problem.b} ${groupsLabel}: ${problem.result} per gruppo. Infatti ${problem.b} \u00d7 ${problem.result} = ${problem.a}.`
      : `Hai ${problem.a} ${items}. Dividi in ${problem.b} ${groupsLabel}. Quanti in ogni gruppo? Cerca il numero che moltiplicato per ${problem.b} d\u00e0 ${problem.a}.`;
  }

  const adding = problem.gameId === "addition";
  const verb = adding ? "Aggiungi" : "Togli";
  const tens = Math.floor(problem.b / 10) * 10;
  const units = problem.b % 10;
  let text = `Parti da ${problem.a}. `;
  if (tens && units) {
    const intermediate = adding ? problem.a + tens : problem.a - tens;
    text += `${verb} prima ${tens}: arrivi a ${intermediate}. Poi ${adding ? "aggiungi" : "togli"} ${units}.`;
  } else {
    text += `${verb} ${problem.b}, ${adding ? "contando in avanti" : "contando indietro"}${tens ? " a passi di 10" : ""}.`;
  }
  return reveal ? `${text} Il risultato \u00e8 ${problem.result}.` : text;
}
