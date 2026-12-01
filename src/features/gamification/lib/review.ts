/**
 * Modalità ripasso: a fine partita il bambino può rifare solo le domande sbagliate.
 * Il ripasso è un round "leggero": non viene registrato come partita e non dà stelle,
 * così sbagliare apposta per poi rifare le domande non conviene mai.
 */

/** Quanti giri di ripasso al massimo, per non trasformare l'errore in frustrazione. */
export const MAX_REVIEW_PASSES = 3;

export type ReviewInfo = {
  /** Giro di ripasso corrente, a partire da 1. */
  pass: number;
  /** Quante domande aveva la partita originale, per "Giochiamo ancora". */
  length: number;
};

type ReviewableRound = {
  id: string;
  questions: readonly unknown[];
  answers: readonly unknown[];
  review?: ReviewInfo;
};

function shuffle<Value>(values: readonly Value[], random = Math.random): Value[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

/** Rimescola le opzioni di una domanda, per non ricordare solo la posizione della risposta. */
export function shuffleOptions<Question extends { options: readonly unknown[] }>(question: Question): Question {
  return { ...question, options: shuffle(question.options) };
}

/** Le risposte sbagliate dicono quali domande rifare: le domande sono nello stesso ordine delle risposte. */
export function wrongQuestions<Round extends ReviewableRound>(
  round: Round,
  isWrong: (answer: Round["answers"][number]) => boolean,
): Round["questions"][number][] {
  return round.answers.flatMap((answer, index) => (isWrong(answer) ? [round.questions[index]] : []));
}

export function canReview<Round extends ReviewableRound>(round: Round, wrongCount: number): boolean {
  return wrongCount > 0 && (round.review?.pass ?? 0) < MAX_REVIEW_PASSES;
}

/**
 * Crea il round di ripasso con le sole domande sbagliate, in ordine nuovo.
 * `remix` permette a ogni mondo di rimescolare le opzioni quando l'ordine non ha significato.
 */
export function createReviewRound<Round extends ReviewableRound>(
  round: Round,
  isWrong: (answer: Round["answers"][number]) => boolean,
  remix: (question: Round["questions"][number]) => Round["questions"][number] = (question) => question,
): Round | null {
  const questions = wrongQuestions(round, isWrong);
  if (!canReview(round, questions.length)) return null;
  return {
    ...round,
    id: `review-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    questions: shuffle(questions).map(remix),
    answers: [],
    review: {
      pass: (round.review?.pass ?? 0) + 1,
      length: round.review?.length ?? round.questions.length,
    },
  };
}
