import assert from "node:assert/strict";
import test from "node:test";
import { MAX_REVIEW_PASSES, canReview, createReviewRound, shuffleOptions } from "../src/features/gamification/lib/review.ts";

type Question = { id: string; options: number[]; result: number };
type Answer = { question: Question; selected: number };
type Round = { id: string; questions: Question[]; answers: Answer[]; review?: { pass: number; length: number } };

const questions: Question[] = [1, 2, 3, 4].map((n) => ({ id: `q${n}`, options: [n, n + 10, n + 20], result: n }));
const round: Round = {
  id: "round-1",
  questions,
  answers: [
    { question: questions[0], selected: 1 },
    { question: questions[1], selected: 99 },
    { question: questions[2], selected: 3 },
    { question: questions[3], selected: 99 },
  ],
};
const isWrong = (answer: Answer) => answer.question.result !== answer.selected;

test("il ripasso contiene solo le domande sbagliate e riparte da zero", () => {
  const review = createReviewRound(round, isWrong);
  assert.ok(review);
  assert.deepEqual(review.questions.map((q) => q.id).sort(), ["q2", "q4"]);
  assert.deepEqual(review.answers, []);
  assert.notEqual(review.id, round.id);
  assert.deepEqual(review.review, { pass: 1, length: 4 });
});

test("i giri successivi ricordano la lunghezza originale", () => {
  const first = createReviewRound(round, isWrong)!;
  const second = createReviewRound(
    { ...first, answers: first.questions.map((question) => ({ question, selected: 0 })) },
    isWrong,
  );
  assert.deepEqual(second?.review, { pass: 2, length: 4 });
});

test("niente ripasso senza errori o dopo l'ultimo giro", () => {
  assert.equal(createReviewRound({ ...round, answers: round.answers.slice(0, 1) }, isWrong), null);
  assert.equal(canReview({ ...round, review: { pass: MAX_REVIEW_PASSES, length: 4 } }, 2), false);
  assert.equal(canReview(round, 2), true);
});

test("shuffleOptions mantiene le stesse opzioni", () => {
  const remixed = shuffleOptions(questions[0]);
  assert.deepEqual([...remixed.options].sort(), [...questions[0].options].sort());
  assert.equal(remixed.result, 1);
});
