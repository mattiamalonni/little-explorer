import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import {
  CONTINENTS,
  countries,
  countryWithArticle,
  createRound,
  directionBetween,
  distractors,
  flagModes,
  flagQuestion,
  gameEntries,
  games,
  mapQuestion,
  PLACES,
  scoreRound,
  setupEntries,
  type Question,
} from "../src/features/geography/data/games.ts";

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function assertWellFormed(question: Question, label: string) {
  assert.equal(question.options.length, 4, label);
  const ids = question.options.map((option) => option.id);
  assert.equal(new Set(ids).size, 4, `${label}: ${ids.join(", ")}`);
  assert.ok(ids.includes(question.answer), label);
  for (const option of question.options) {
    if (option.image) assert.ok(existsSync(`public/illustrations/${option.image}.svg`), `${label}: ${option.image}`);
  }
  if (question.visual?.kind === "image")
    assert.ok(existsSync(`public/illustrations/${question.visual.image}.svg`), `${label}: ${question.visual.image}`);
}

test("Geografia: cinque giochi, con voci uniche e sezioni che le coprono tutte", () => {
  assert.equal(games.length, 5);
  for (const game of games) {
    const entries = setupEntries(game.id);
    if (game.id === "mappa") {
      assert.equal(entries.length, 0);
      continue;
    }
    assert.ok(entries.length >= 18, `${game.id}: ${entries.length}`);
    const ids = entries.map((entry) => entry.id);
    assert.equal(new Set(ids).size, ids.length, game.id);
    const sections = new Set(game.sections?.map((section) => section.id));
    for (const entry of entries) assert.ok(sections.has(entry.group), `${game.id}/${entry.id}: ${entry.group}`);
  }
});

test("Bandiere: 63 paesi con bandiera, somiglianze valide e preposizioni giuste", () => {
  assert.equal(countries.length, 63);
  const ids = new Set(countries.map((country) => country.id));
  assert.equal(ids.size, countries.length);
  for (const country of countries) {
    assert.ok(existsSync(`public/illustrations/${country.id}.svg`), country.id);
    assert.ok(CONTINENTS.includes(country.continent), country.id);
    assert.match(country.of, /^(di|del|dell'|della|dello|dei|degli|delle) ?/, country.id);
    for (const other of country.similar ?? []) {
      assert.ok(ids.has(other), `${country.id} → ${other}`);
      assert.notEqual(other, country.id);
    }
  }
  assert.equal(countryWithArticle(countries.find((country) => country.id === "united-states")!), "gli Stati Uniti");
  assert.equal(countryWithArticle(countries.find((country) => country.id === "italy")!), "l'Italia");
  assert.equal(countryWithArticle(countries.find((country) => country.id === "cuba")!), "Cuba");
});

test("Bandiere: ogni tipo di domanda ha quattro scelte diverse e la bandiera simile tra le prime", () => {
  const random = seeded(7);
  for (const country of countries) {
    for (const mode of flagModes(country)) {
      const question = flagQuestion(country, mode, countries, 0, random);
      assertWellFormed(question, `${country.id}/${mode}`);
    }
  }
  const italy = countries.find((country) => country.id === "italy")!;
  const question = flagQuestion(italy, "name", countries, 0, seeded(3));
  assert.deepEqual(new Set(question.options.map((option) => option.id)), new Set(["Italia", "Irlanda", "Messico", "Ungheria"]));
  const flags = flagQuestion(italy, "flag", countries, 0, seeded(3));
  assert.ok(flags.imageChoices);
  assert.ok(flags.options.every((option) => option.image));
  // San Marino e il Vaticano hanno la capitale con lo stesso nome: niente domanda sulla capitale.
  assert.ok(!flagModes(countries.find((country) => country.id === "san-marino")!).includes("capital"));
  assert.ok(!flagModes(countries.find((country) => country.id === "russia")!).includes("continent"));
});

test("Geografia: le voci scritte hanno tre alternative diverse e immagini esistenti", () => {
  const random = seeded(11);
  for (const game of games) {
    const entries = gameEntries(game.id);
    for (const entry of entries) {
      const wrong = distractors(entries, entry, random);
      assert.equal(wrong.length, 3, `${game.id}/${entry.id}`);
      assert.equal(new Set([entry.answer, ...wrong]).size, 4, `${game.id}/${entry.id}`);
      if (entry.visual?.kind === "image")
        assert.ok(existsSync(`public/illustrations/${entry.visual.image}.svg`), entry.visual.image);
    }
  }
});

test("Mappa: direzioni, luoghi giusti e passeggiate che arrivano a destinazione", () => {
  assert.equal(directionBetween(12, 2, 5), "nord");
  assert.equal(directionBetween(12, 4, 5), "nord-est");
  assert.equal(directionBetween(12, 20, 5), "sud-ovest");
  const random = seeded(5);
  for (let index = 0; index < 60; index++) {
    for (const kind of ["what-is", "which-direction", "walk"] as const) {
      const question = mapQuestion(kind, index, random);
      assertWellFormed(question, `${kind}-${index}`);
      assert.equal(question.visual?.kind, "map");
      if (question.visual?.kind !== "map") continue;
      const { map, from } = question.visual;
      const start = map.places.find((entry) => entry.cell === from);
      assert.ok(start, kind);
      if (kind === "which-direction") {
        const target = map.places.find((entry) => question.prompt.includes(`è ${PLACES[entry.place].label},`))!;
        assert.equal(directionBetween(from, target.cell, map.cols), question.answer);
        continue;
      }
      const target = map.places.find((entry) => entry.place === question.answer);
      assert.ok(target, `${kind}: la risposta è sulla mappa`);
      if (kind === "walk") {
        const steps = [...question.prompt.matchAll(/(\d+) pass[oi] verso (Nord|Sud|Est|Ovest)/g)];
        let col = from % map.cols;
        let row = Math.floor(from / map.cols);
        for (const [, count, direction] of steps) {
          if (direction === "Est") col += Number(count);
          if (direction === "Ovest") col -= Number(count);
          if (direction === "Nord") row -= Number(count);
          if (direction === "Sud") row += Number(count);
        }
        assert.equal(row * map.cols + col, target!.cell, question.prompt);
      } else {
        // Nessun'altra scelta sta in quella direzione: la risposta è una sola.
        const direction = directionBetween(from, target!.cell, map.cols);
        for (const option of question.options) {
          if (option.id === question.answer) continue;
          const other = map.places.find((entry) => entry.place === option.id);
          if (other) assert.ok(!directionBetween(from, other.cell, map.cols).includes(direction), question.prompt);
        }
      }
    }
  }
});

test("Geografia: createRound rispetta lunghezza e voci scelte", () => {
  const round = createRound("bandiere", { length: 8 }, undefined, seeded(3));
  assert.equal(round.questions.length, 8);
  for (const question of round.questions) assertWellFormed(question, question.id);

  const chosen = createRound("paesaggi", { entries: ["penisola", "golfo", "foce", "valle"], length: 10 }, undefined, seeded(5));
  assert.equal(chosen.questions.length, 4);
  assert.ok(chosen.questions.every((question) => ["penisola", "golfo", "foce", "valle"].includes(question.entryId)));
  const answers = chosen.questions.map((question, index) => ({ question, selected: question.answer, correct: index > 0 }));
  assert.equal(scoreRound(answers), 3);

  const europe = countries.filter((country) => country.continent === "Europa").map((country) => country.id);
  const flags = createRound("bandiere", { entries: europe, length: 10 }, undefined, seeded(9));
  assert.ok(flags.questions.every((question) => europe.includes(question.entryId)));

  const map = createRound("mappa", { length: 9 }, undefined, seeded(2));
  assert.equal(map.questions.length, 9);
  assert.deepEqual(new Set(map.questions.map((question) => question.entryId)), new Set(["what-is", "which-direction", "walk"]));
});
