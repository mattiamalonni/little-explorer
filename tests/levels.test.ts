import assert from "node:assert/strict";
import test from "node:test";
import { levelsByScore, wordDifficulty } from "../src/features/gamification/lib/levels.ts";
import { normalizeGameSetting } from "../src/features/gamification/lib/game-settings.ts";
import { games as italianGames, entryLevels, syllableLevel } from "../src/features/italian/data/games.ts";
import { games as englishGames, wordLevels } from "../src/features/english/data/games.ts";
import { countries, flagLevel } from "../src/features/geography/data/games.ts";
import { createRound as createTimeRound } from "../src/features/time/data/games.ts";
import { createRound as createLogicRound } from "../src/features/logic/data/games.ts";

test("levelsByScore divide le voci in tre fasce ordinate", () => {
  assert.deepEqual(
    levelsByScore([5, 1, 9, 3, 7, 2], (value) => value),
    ["medio", "facile", "difficile", "medio", "difficile", "facile"],
  );
  assert.deepEqual(
    levelsByScore([], (value: number) => value),
    [],
  );
});

test("wordDifficulty pesa lunghezza e consonanti vicine", () => {
  assert.ok(wordDifficulty("casa") < wordDifficulty("palla"));
  assert.ok(wordDifficulty("palla") < wordDifficulty("finestra"));
});

test("le sillabe si dividono in facili, medie e difficili secondo le regole", () => {
  const sillabe = italianGames.find((game) => game.id === "sillabe");
  assert.ok(sillabe);
  const level = (answer: string) => syllableLevel({ ...sillabe.entries[0], answer });
  assert.equal(level("ca-sa"), "facile");
  assert.equal(level("a-pe"), "facile");
  assert.equal(level("gat-to"), "medio");
  assert.equal(level("pa-sta"), "medio");
  assert.equal(level("scar-pa"), "medio");
  assert.equal(level("ra-gno"), "difficile");
  assert.equal(level("fio-re"), "difficile");
  assert.equal(level("pe-sce"), "difficile");
});

test("ogni gioco con i livelli ha voci facili, medie e difficili", () => {
  for (const game of italianGames) {
    const levels = entryLevels(game);
    if (!levels) continue;
    assert.deepEqual(new Set(levels.values()), new Set(["facile", "medio", "difficile"]), game.id);
  }
  for (const game of englishGames) {
    const levels = wordLevels(game);
    if (!levels) continue;
    assert.deepEqual(new Set(levels.values()), new Set(["facile", "medio", "difficile"]), game.id);
  }
  const flags = new Set(countries.map((country) => flagLevel(country.id)));
  assert.deepEqual(flags, new Set(["facile", "medio", "difficile"]));
});

test("l'orologio rispetta il livello scelto", () => {
  const easy = createTimeRound("read", { roundLength: 10, level: 1 });
  assert.ok(easy.questions.every((question) => question.minute === 0));
  assert.equal(easy.level, 1);
  const half = createTimeRound("mixed", { roundLength: 10, level: 2 });
  assert.ok(half.questions.every((question) => question.minute === 0 || question.minute === 30));
  assert.ok(half.questions.every((question) => question.mode !== "quarter"));
  for (const question of half.questions) {
    assert.equal(new Set(question.options).size, 4);
    assert.ok(question.options.includes(question.answer));
  }
  // Il gioco dei quarti usa sempre tutti i minuti.
  assert.equal(createTimeRound("quarters", { level: 1 }).level, 3);
});

test("il livello dell'orologio si salva nelle impostazioni", () => {
  assert.equal(normalizeGameSetting({ limit: 2 }).limit, 2);
  assert.equal(normalizeGameSetting({ limit: 7 }).limit, null);
});

test("il gioco misto di logica usa solo i tipi di sfida scelti", () => {
  const round = createLogicRound("mixed", { roundLength: 8, kinds: ["robot", "scales"] });
  assert.ok(round.questions.every((question) => question.kind === "robot" || question.kind === "scales"));
  assert.deepEqual(round.kinds, ["robot", "scales"]);
  // Con meno di due tipi si torna a tutto.
  const all = createLogicRound("mixed", { roundLength: 12, kinds: ["robot"] });
  assert.ok(new Set(all.questions.map((question) => question.kind)).size > 2);
});
