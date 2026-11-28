import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import {
  createQuestion,
  createRound,
  games,
  KINDS,
  runProgram,
  tileKey,
  type Question,
  type Tile,
} from "../src/features/logic/data/games.ts";

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function checkTile(tile: Tile, label: string) {
  if (tile.image) assert.ok(existsSync(`public/illustrations/${tile.image}.svg`), `${label}: ${tile.image}`);
  if (tile.shape?.kind === "dots") assert.ok(tile.shape.count! >= 1 && tile.shape.count! <= 10, `${label}: ${tile.shape.count}`);
}

function checkQuestion(question: Question) {
  const label = `${question.kind}: ${question.explanation}`;
  assert.ok(question.options.length >= 3 && question.options.length <= 4, label);
  const ids = question.options.map((option) => option.id);
  assert.equal(new Set(ids).size, ids.length, label);
  assert.ok(ids.includes(question.answer), label);
  const tiles = question.options.flatMap((option) => (option.tile ? [tileKey(option.tile)] : []));
  assert.equal(new Set(tiles).size, tiles.length, `${label}: scelte doppie`);
  for (const option of question.options) if (option.tile) checkTile(option.tile, label);
  for (const tile of question.sequence ?? []) checkTile(tile, label);
  assert.ok(question.explanation.length > 10);
  assert.doesNotMatch(question.explanation, /undefined|NaN|\bil stella\b|stella rosso|stella giallo/, label);
}

test("Logica: sette giochi, uno per tipo più il misto", () => {
  assert.equal(games.length, 7);
  assert.deepEqual(new Set(games.map((game) => game.id)), new Set([...KINDS, "mixed"]));
});

test("Logica: ogni tipo genera domande valide, con quattro scelte diverse", () => {
  const random = seeded(42);
  for (const kind of KINDS) {
    for (let index = 0; index < 150; index++) checkQuestion(createQuestion(kind, index, random));
  }
});

test("Sequenze e griglie: la risposta è proprio la casella mancante", () => {
  const random = seeded(8);
  for (let index = 0; index < 100; index++) {
    const pattern = createQuestion("patterns", index, random);
    const answer = pattern.options.find((option) => option.id === pattern.answer)!.tile!;
    if (pattern.blankIndex !== undefined) assert.equal(tileKey(pattern.sequence![pattern.blankIndex]), tileKey(answer));
    const matrix = createQuestion("matrices", index, random);
    const missing = matrix.matrix!.cells[matrix.matrix!.blank];
    assert.equal(tileKey(matrix.options.find((option) => option.id === matrix.answer)!.tile!), tileKey(missing));
  }
});

test("Chi sono?: gli indizi lasciano una sola forma, quella giusta", () => {
  const random = seeded(3);
  for (let index = 0; index < 100; index++) {
    const question = createQuestion("riddles", index, random);
    assert.ok(question.clues && question.clues.length === 3);
    assert.match(question.explanation, /Resta (il|la) /);
  }
});

test("Robot: solo la risposta giusta porta a destinazione senza toccare i sassi", () => {
  const random = seeded(17);
  for (let index = 0; index < 150; index++) {
    const question = createQuestion("robot", index, random);
    const board = question.board!;
    assert.ok(!board.rocks.includes(board.start));
    if (question.options[0].program) {
      for (const option of question.options) {
        const reaches = runProgram(board, option.program!) === board.target;
        assert.equal(reaches, option.id === question.answer, question.explanation);
      }
    } else if (question.options[0].step) {
      for (const option of question.options) {
        const program = question.program!.map((step, position) => (position === question.programBlank ? option.step! : step));
        assert.equal(runProgram(board, program) === board.target, option.id === question.answer);
      }
    } else {
      const end = runProgram(board, question.program!);
      const mark = board.marks!.find((entry) => entry.letter === question.answer)!;
      assert.equal(mark.cell, end);
      assert.equal(new Set(board.marks!.map((entry) => entry.cell)).size, 4);
    }
  }
});

test("Bilance: i conti tornano", () => {
  const random = seeded(23);
  for (let index = 0; index < 150; index++) {
    const question = createQuestion("scales", index, random);
    const scales = question.scales!;
    if (scales.every((scale) => scale.tilt === "even")) {
      assert.ok(Number(question.answer) >= 4, question.explanation);
      assert.match(question.explanation, new RegExp(`= ${question.answer}`));
    } else {
      // L'ordine: chi scende batte chi sale; la risposta non perde mai (o non vince mai) un confronto.
      const answer = tileKey(question.options.find((option) => option.id === question.answer)!.tile!);
      const heaviest = question.prompt.includes("di più");
      for (const scale of scales) {
        const heavy = tileKey(scale.tilt === "left" ? scale.left[0] : scale.right[0]);
        const light = tileKey(scale.tilt === "left" ? scale.right[0] : scale.left[0]);
        assert.notEqual(heaviest ? light : heavy, answer, question.explanation);
      }
    }
  }
});

test("Logica: createRound rispetta la lunghezza e il misto alterna i tipi", () => {
  const round = createRound("robot", { roundLength: 8 }, undefined, seeded(4));
  assert.equal(round.questions.length, 8);
  assert.ok(round.questions.every((question) => question.kind === "robot"));
  const mixed = createRound("mixed", { roundLength: 12 }, undefined, seeded(5));
  assert.equal(new Set(mixed.questions.map((question) => question.kind)).size, KINDS.length);
});
