import assert from "node:assert/strict";
import test from "node:test";
import { audioFilename, wordAudioPath } from "../src/features/english/lib/audio.ts";
import {
  WORD_CATEGORY_IDS,
  categoryOf,
  createRound as createEnglishRound,
  games as englishGames,
  scoreRound as scoreEnglishRound,
  wordCategories,
  wordKey,
} from "../src/features/english/data/games.ts";
import {
  createRound as createMathRound,
  isOperationQuestion,
  recordAnswer,
  scoreRound as scoreMathRound,
  type ChainQuestion,
  type OrderQuestion,
  type PlaceValueQuestion,
  type WordProblemQuestion,
} from "../src/features/math/data/games.ts";

const fixedRandom = () => 0.42;

test("English: createRound produce il numero richiesto di domande con quattro opzioni", () => {
  const round = createEnglishRound("words", { length: 5 }, undefined, fixedRandom);
  assert.equal(round.questions.length, 5);
  assert.equal(round.roundLength, 5);
  for (const question of round.questions) {
    assert.equal(question.options.length, 4);
    assert.ok(question.options.some((option) => option.english === question.word.english));
  }
});

test("English: la prima domanda non si ripete rispetto al round precedente", () => {
  const first = createEnglishRound("words", { length: 6 }, undefined, fixedRandom);
  const second = createEnglishRound("words", { length: 6 }, first, fixedRandom);
  assert.notEqual(second.questions[0].word.english, first.questions[0].word.english);
});

test("English: scoreRound conta solo le risposte giuste", () => {
  const round = createEnglishRound("words", { length: 4 }, undefined, fixedRandom);
  const answers = round.questions.map((question, index) => ({
    word: question.word,
    selected: index === 0 ? question.options.find((option) => option.english !== question.word.english)! : question.word,
  }));
  assert.equal(scoreEnglishRound(answers), 3);
  assert.equal(scoreEnglishRound([]), 0);
});

test("English: Indovina la parola raccoglie tutte le categorie di parole singole", () => {
  const words = englishGames.find((game) => game.id === "words")!;
  assert.equal(wordCategories.length, WORD_CATEGORY_IDS.length);
  for (const category of wordCategories) {
    assert.ok(!englishGames.some((game) => game.id === category.id), `${category.id} non è più un gioco a parte`);
    const own = words.words.filter((word) => word.category === category.id);
    assert.equal(own.length, category.words.length, category.id);
  }
  const keys = words.words.map(wordKey);
  assert.equal(new Set(keys).size, keys.length, "chiavi uniche anche per Book in oggetti e classe");
});

test("English: nel gioco misto le alternative vengono dalla stessa categoria", () => {
  for (let seed = 0; seed < 30; seed++) {
    let state = seed + 1;
    const random = () => ((state = (state * 16807) % 2147483647) - 1) / 2147483646;
    const round = createEnglishRound("words", { length: 10 }, undefined, random);
    const english = round.questions.map((question) => question.word.english);
    assert.equal(new Set(english).size, english.length, "nessuna parola ripetuta nel round");
    for (const question of round.questions) {
      assert.equal(question.options.length, 4);
      assert.equal(new Set(question.options.map((option) => option.english)).size, 4);
      for (const option of question.options) assert.equal(option.category, question.word.category);
      assert.ok(categoryOf(question.word));
    }
  }
});

test("English: con una sola parola scelta per categoria le alternative si completano dalla categoria", () => {
  const words = englishGames.find((game) => game.id === "words")!;
  const picked = ["colors", "animals", "food", "numbers"].map((id) => wordKey(words.words.find((word) => word.category === id)!));
  const round = createEnglishRound("words", { words: picked, length: 4 }, undefined, fixedRandom);
  assert.deepEqual([...round.selection].sort(), [...picked].sort());
  for (const question of round.questions) {
    assert.equal(question.options.length, 4);
    for (const option of question.options) assert.equal(option.category, question.word.category);
  }
});

test("English: audioFilename produce slug coerenti con gli MP3", () => {
  assert.equal(audioFilename("I'm happy"), "i-m-happy.mp3");
  assert.equal(audioFilename("You aren't sad"), "you-aren-t-sad.mp3");
  assert.equal(wordAudioPath("Red"), "/audio/english/red.mp3");
});

test("Math: limiti e lunghezza del round vengono rispettati", () => {
  const round = createMathRound("addition", 10, { length: 6 }, undefined, fixedRandom);
  assert.equal(round.questions.length, 6);
  for (const question of round.questions) {
    assert.ok(isOperationQuestion(question));
    assert.ok(question.a + question.b >= 0);
    assert.ok(Math.max(question.a, question.b) <= 10);
    assert.ok(question.options.includes(question.result));
  }
});

test("Math: recordAnswer rifiuta domande fuori ordine e calcola il punteggio", () => {
  const round = createMathRound("addition", 10, { length: 4 }, undefined, fixedRandom);
  const firstQuestion = round.questions[0];
  assert.ok(isOperationQuestion(firstQuestion));
  const answered = recordAnswer(round, firstQuestion.id, firstQuestion.result);
  assert.equal(answered.answers.length, 1);
  assert.equal(answered.answers[0].selected, firstQuestion.result);

  const wrong = recordAnswer(
    round,
    firstQuestion.id,
    firstQuestion.options.find((value) => value !== firstQuestion.result)!,
  );
  assert.equal(scoreMathRound(wrong.answers), 0);
  assert.equal(scoreMathRound(answered.answers), 1);
  assert.throws(() => recordAnswer(round, "id-inesistente", 1));
});

function seeded(seed: number) {
  let state = seed + 1;
  return () => ((state = (state * 16807) % 2147483647) - 1) / 2147483646;
}

test("Math: In ordine mette in fila cinque numeri diversi entro il limite, nei due versi", () => {
  for (let seed = 0; seed < 20; seed++) {
    for (const limit of [20, 100]) {
      const round = createMathRound("ordering", limit, { length: 6 }, undefined, seeded(seed));
      assert.equal(round.questions.length, 6);
      const directions = new Set<string>();
      for (const question of round.questions as OrderQuestion[]) {
        assert.equal(question.kind, "order");
        directions.add(question.direction);
        assert.equal(question.options.length, 5);
        assert.equal(new Set(question.options).size, 5);
        for (const value of question.options) assert.ok(value >= 0 && value <= limit);
        const sorted = [...question.options].sort((a, b) => (question.direction === "up" ? a - b : b - a));
        assert.deepEqual(question.result, sorted);
      }
      assert.deepEqual([...directions].sort(), ["down", "up"]);
    }
  }
  assert.throws(() => createMathRound("ordering", 10, { length: 4 }));
});

test("Math: In ordine valuta la fila intera", () => {
  const round = createMathRound("ordering", 100, { length: 2 }, undefined, fixedRandom);
  const question = round.questions[0] as OrderQuestion;
  const right = recordAnswer(round, question.id, question.result);
  assert.equal(scoreMathRound(right.answers), 1);
  const swapped = [...question.result];
  [swapped[0], swapped[1]] = [swapped[1], swapped[0]];
  assert.equal(scoreMathRound(recordAnswer(round, question.id, swapped).answers), 0);
  assert.throws(() => recordAnswer(round, question.id, question.result.slice(1)));
  assert.throws(() => recordAnswer(round, question.id, [999, ...question.result.slice(1)]));
});

test("Math: Decine e unità alterna scomponi e componi, con numeri da 10 a 99", () => {
  for (let seed = 0; seed < 20; seed++) {
    const round = createMathRound("place-value", 100, { length: 6 }, undefined, seeded(seed));
    const questions = round.questions as PlaceValueQuestion[];
    assert.equal(questions.filter((question) => question.mode === "split").length, 3);
    assert.equal(new Set(questions.map((question) => question.result)).size, 6);
    for (const question of questions) {
      assert.ok(question.result >= 10 && question.result <= 99);
      assert.equal(question.options.length, 4);
      assert.equal(new Set(question.options).size, 4);
      assert.ok(question.options.includes(question.result));
    }
  }
});

test("Math: le catene hanno i buchi giusti e due tessere che non ci stanno", () => {
  for (let seed = 0; seed < 20; seed++) {
    for (const level of [2, 3, 23]) {
      const round = createMathRound("chains", level, { length: 8 }, undefined, seeded(seed));
      assert.equal(round.questions.length, 8);
      assert.equal(new Set(round.questions.map((question) => question.id)).size, 8);
      for (const question of round.questions as ChainQuestion[]) {
        if (level !== 23) assert.equal(question.step, level);
        assert.deepEqual(
          question.values,
          Array.from({ length: 11 }, (_, index) => index * question.step),
        );
        assert.ok(question.blanks.length >= 3 && question.blanks.length <= 5);
        assert.ok(!question.blanks.includes(0));
        assert.deepEqual(
          question.result,
          question.blanks.map((index) => question.values[index]),
        );
        assert.equal(question.options.length, question.blanks.length + 2);
        assert.equal(question.options.filter((value) => value % question.step !== 0).length, 2);
      }
      if (level === 23) {
        const steps = new Set((round.questions as ChainQuestion[]).map((question) => question.step));
        assert.deepEqual([...steps].sort(), [2, 3]);
      }
    }
  }
  const round = createMathRound("chains", 2, { length: 1 }, undefined, fixedRandom);
  const chain = round.questions[0] as ChainQuestion;
  assert.equal(scoreMathRound(recordAnswer(round, chain.id, chain.result).answers), 1);
  assert.throws(() => recordAnswer(round, chain.id, chain.result.slice(1)));
});

test("Math: i problemi mescolano addizioni, sottrazioni e moltiplicazioni con risultati giusti", () => {
  const sign = ["+", "-", "*"];
  for (let seed = 0; seed < 30; seed++) {
    for (const limit of [20, 100]) {
      const round = createMathRound("word-problems", limit, { length: 8 }, undefined, seeded(seed));
      const questions = round.questions as WordProblemQuestion[];
      assert.equal(questions.length, 8);
      assert.equal(new Set(questions.map((question) => question.id)).size, 8);
      assert.deepEqual([...new Set(questions.map((question) => question.schema))].sort(), ["groups", "join", "missing", "take"]);
      for (const question of questions) {
        const [operation, value] = question.result;
        const expected =
          operation === 0 ? question.a + question.b : operation === 1 ? question.a - question.b : question.a * question.b;
        assert.equal(value, expected, `${question.a} ${sign[operation]} ${question.b}`);
        assert.ok(value >= 1 && value <= limit, `${question.id}: ${value} entro ${limit}`);
        assert.ok(question.a >= 2 && question.b >= 2);
        assert.equal(question.options.length, 4);
        assert.equal(new Set(question.options).size, 4);
        assert.ok(question.options.includes(value));
        assert.ok(question.options.every((option) => option >= 0));
        const story = [...question.facts, question.ask].join(" ");
        assert.ok(story.includes(String(question.a)) && story.includes(String(question.b)), story);
        assert.ok(question.ask.endsWith("?"));
      }
    }
  }
});

test("Math: nei problemi servono sia l'operazione sia il risultato giusti", () => {
  const round = createMathRound("word-problems", 20, { length: 2 }, undefined, fixedRandom);
  const question = round.questions[0] as WordProblemQuestion;
  const [operation, value] = question.result;
  assert.equal(scoreMathRound(recordAnswer(round, question.id, [operation, value]).answers), 1);
  const otherOperation = (operation + 1) % 3;
  assert.equal(scoreMathRound(recordAnswer(round, question.id, [otherOperation, value]).answers), 0);
  const otherValue = question.options.find((option) => option !== value)!;
  assert.equal(scoreMathRound(recordAnswer(round, question.id, [operation, otherValue]).answers), 0);
  assert.throws(() => recordAnswer(round, question.id, [3, value]));
  assert.throws(() => recordAnswer(round, question.id, [operation, 999]));
  assert.throws(() => recordAnswer(round, question.id, value));
  assert.throws(() => createMathRound("word-problems", 10, { length: 4 }));
});
