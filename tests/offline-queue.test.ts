import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_REMEMBERED_REWARDS,
  offlineStorageKey,
  parseOfflineState,
  trimRewards,
} from "../src/features/gamification/lib/offline-queue.ts";
import { applyRound, createDefaultProgress, type RoundReward } from "../src/features/gamification/lib/progress.ts";

const input = { roundId: "round-1", world: "math", gameId: "addition", correct: 3, total: 4 } as const;

function reward(roundId: string): RoundReward {
  return { roundId, stars: 3, perfect: false, newBadges: ["first-round"], levelBefore: 1, levelAfter: 1, totalStars: 3 };
}

test("una coda salvata viene riletta con partite, progresso e ricompense", () => {
  const { progress } = applyRound(createDefaultProgress(), input);
  const state = parseOfflineState(
    JSON.parse(JSON.stringify({ progress, pending: [input], rewards: { "round-1": reward("round-1") } })),
  );
  assert.ok(state);
  assert.deepEqual(state.pending, [input]);
  assert.equal(state.progress.stars, progress.stars);
  assert.deepEqual(state.rewards["round-1"], reward("round-1"));
});

test("partite e ricompense malformate vengono scartate", () => {
  const state = parseOfflineState({
    progress: { stars: "molte" },
    pending: [input, { roundId: "", world: "math" }, { ...input, world: "musica" }, "rotto"],
    rewards: { "round-1": reward("round-1"), "round-2": reward("altro"), "round-3": { stars: 1 } },
  });
  assert.ok(state);
  assert.deepEqual(state.pending, [input]);
  assert.deepEqual(Object.keys(state.rewards), ["round-1"]);
  assert.equal(state.progress.stars, 0);
});

test("uno stato che non è un oggetto non viene accettato", () => {
  assert.equal(parseOfflineState(null), null);
  assert.equal(parseOfflineState([input]), null);
  assert.equal(parseOfflineState("ciao"), null);
});

test("si ricordano solo le ricompense più recenti", () => {
  const rewards = new Map<string, RoundReward>();
  for (let index = 0; index < MAX_REMEMBERED_REWARDS + 5; index++) rewards.set(`round-${index}`, reward(`round-${index}`));
  const trimmed = trimRewards(rewards);
  assert.equal(Object.keys(trimmed).length, MAX_REMEMBERED_REWARDS);
  assert.ok(!("round-0" in trimmed));
  assert.ok(`round-${MAX_REMEMBERED_REWARDS + 4}` in trimmed);
});

test("ogni account ha la sua coda", () => {
  assert.notEqual(offlineStorageKey("a"), offlineStorageKey("b"));
});
