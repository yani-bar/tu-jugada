import type { Draw } from "./data";
export const range = (min = 0, max = 99) =>
  Array.from({ length: Math.max(0, max - min + 1) }, (_, i) => i + min);
export const pad = (n: number) => String(n).padStart(2, "0");
export const mirror = (n: number) => (n % 10) * 10 + Math.floor(n / 10);
export const hits = (choice: number[], result: number[]) =>
  choice.filter((n) => result.includes(n));
export function summary(rows: Draw[], n: number) {
  const seen = rows.flatMap((d, i) => (d.numbers.includes(n) ? [i] : []));
  let gap = 0,
    record = 0;
  for (const row of rows) {
    gap = row.numbers.includes(n) ? 0 : gap + 1;
    record = Math.max(record, gap);
  }
  return {
    seen,
    count: seen.length,
    last: rows[seen[0]]?.date,
    delay: seen[0] ?? rows.length,
    record,
    interval:
      seen.length > 1 ? (seen.at(-1)! - seen[0]) / (seen.length - 1) : null,
  };
}
export function duel(rows: Draw[], choice: number[]) {
  const counts = rows.map((d) => hits(choice, d.numbers).length);
  return {
    total: counts.reduce((a, b) => a + b, 0),
    distribution: range(0, choice.length).map(
      (n) => counts.filter((c) => c === n).length,
    ),
    counts,
  };
}
export function patterns(numbers: number[]) {
  return [
    numbers.some((n) => n !== mirror(n) && numbers.includes(mirror(n))),
    new Set(numbers.map((n) => n % 10)).size < numbers.length,
    numbers.some((n) => numbers.includes(n + 1)),
    numbers.some((n) => n === mirror(n)),
  ];
}
export function generate(
  size: number,
  required: number[],
  allowed: number[],
  even: number,
  amount: number,
) {
  const base = [...new Set(required)];
  if (base.length > size || base.some((n) => !allowed.includes(n))) return [];
  const pool = [...new Set(allowed)].filter((n) => !base.includes(n));
  const take = (list: number[], k: number) =>
    Array.from(
      { length: k },
      () => list.splice(Math.floor(Math.random() * list.length), 1)[0],
    );
  const out = new Map<string, number[]>();
  for (let attempt = 0; attempt < 500 && out.size < amount; attempt++) {
    const need = size - base.length;
    if (pool.length < need) break;
    const a = pool.filter((n) => n % 2 === 0),
      b = pool.filter((n) => n % 2 === 1);
    const k = even - base.filter((n) => n % 2 === 0).length;
    if (even >= 0 && (k < 0 || k > need || k > a.length || need - k > b.length))
      break;
    const nums = [
      ...base,
      ...(even < 0
        ? take([...pool], need)
        : [...take(a, k), ...take(b, need - k)]),
    ].sort((a, b) => a - b);
    out.set(nums.join(), nums);
  }
  return [...out.values()];
}
