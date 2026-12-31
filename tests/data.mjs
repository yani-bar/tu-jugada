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

import { argentinaDay, daily, carton, quiniela } from "../lib/data.ts";
test("pálpito estable hasta medianoche argentina", () => {
  const a = argentinaDay(new Date("2026-04-11T03:00:00Z"));
  const b = argentinaDay(new Date("2026-04-12T02:59:59Z"));
  const c = argentinaDay(new Date("2026-04-12T03:00:00Z"));
  assert.equal(a, b);
  assert.equal(c, "2026-04-12");
  games.forEach(({ min, max, size }, g) => {
    const p = daily(a, g);
    assert.deepEqual(p, daily(b, g));
    assert.notDeepEqual(p, daily(c, g));
    assert.equal(new Set(p).size, quiniela(g) ? 3 : size);
    assert.ok(p.every((n) => n >= min && n <= max));
  });
});
test("Telekino y Rekino tienen un solo cartón y extracciones distintas", () => {
  for (const g of [3, 8]) {
    assert.ok(carton(g) && !quiniela(g));
    assert.equal(games[g].size, 15);
    assert.equal(games[g].min, 1);
    assert.equal(games[g].max, 25);
  }
  assert.deepEqual(daily("2026-01-07", 3), daily("2026-01-07", 8));
  assert.notDeepEqual(demo.history(3), demo.history(8));
});
