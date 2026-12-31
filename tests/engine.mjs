import test from "node:test";
import assert from "node:assert/strict";
import {
  generate,
  summary,
  duel,
  patterns,
  mirror,
  range,
} from "../lib/engine.ts";
const rows = [[1], [0, 0], [2], [3], [0]].map((numbers, i) => ({
  numbers,
  date: String(5 - i),
}));
test("atrasos, intervalos, duplicados y ausencia", () => {
  assert.deepEqual(summary(rows, 0), {
    seen: [1, 4],
    count: 2,
    last: "4",
    delay: 1,
    record: 2,
    interval: 3,
  });
  assert.equal(summary(rows, 4).record, 5);
  assert.equal(summary(rows, 1).delay, 0);
});
test("simulación por sorteo y distribución", () => {
  assert.deepEqual(duel(rows, [0, 2]), {
    counts: [0, 1, 1, 0, 1],
    total: 3,
    distribution: [2, 3, 0],
  });
});
test("restricciones y casos imposibles", () => {
  const batch = generate(6, [4], range(2, 30), 2, 4);
  assert.equal(batch.length, 4);
  for (const r of batch) {
    assert.ok(r.includes(4));
    assert.equal(r.filter((n) => !(n % 2)).length, 2);
    assert.equal(new Set(r).size, 6);
  }
  assert.deepEqual(generate(6, [0], range(2, 30), 2, 1), []);
  assert.deepEqual(generate(2, [2, 4], range(), 1, 1), []);
});
test("espejo con cero y patrones", () => {
  assert.equal(mirror(3), 30);
  assert.deepEqual(patterns([3, 30, 33, 34]), [true, true, true, true]);
});
import { words, discover } from "../lib/words.ts";
test("100 fichas y suma recreativa reproducible", () => {
  assert.equal(words.length, 100);
  assert.equal(words[6], "Perro");
  assert.equal(discover("Ána 12"), 19);
  assert.equal(discover("ZZZZ"), 4);
});
