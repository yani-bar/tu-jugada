import test from "node:test";
import assert from "node:assert/strict";
import { demo, games, frequencies, sample } from "../lib/data.ts";
test("historial reproducible y ordenado", () => {
  games.forEach((game, i) => {
    const draws = demo.history(i);
    assert.deepEqual(draws, demo.history(i));
    assert.equal(draws.length, 30);
    draws.forEach((d, j) => {
      if (j) assert.ok(d.date < draws[j - 1].date);
    });
  });
});
test("cantidad, rango y números únicos", () => {
  games.forEach(({ size, min, max }, i) => {
    for (const numbers of [
      sample(i),
      ...demo.history(i).map((d) => d.numbers),
    ]) {
      assert.equal(numbers.length, size);
      assert.equal(new Set(numbers).size, size);
      assert.ok(numbers.every((n) => n >= min && n <= max));
    }
  });
});
test("frecuencias con empates y cero", () => {
  assert.deepEqual(frequencies([{ numbers: [0, 2] }, { numbers: [1, 2] }]), [
    [2, 2],
    [0, 1],
    [1, 1],
  ]);
});
