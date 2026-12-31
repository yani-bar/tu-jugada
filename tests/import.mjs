import test from "node:test";
import assert from "node:assert/strict";
import { merge } from "../scripts/import.mjs";
import { sources } from "../lib/sources.ts";
const fixture = {
  game: 0,
  date: "2020-01-01",
  id: 1,
  numbers: [1, 2, 3, 4, 5, 6],
  verified: true,
  url: sources[0],
};
test("importación idempotente y conflictos", () => {
  const data = merge({}, [fixture, fixture]);
  assert.equal(data[0].length, 1);
  for (const change of [
    { id: 2 },
    { numbers: [2] },
    { verified: false },
    { date: "2020-02-30" },
    { url: "https://example.org" },
    { numbers: [1, 2, 3, 4, 5, 5] },
  ])
    assert.throws(() => merge(data, [{ ...fixture, ...change }]));
});
