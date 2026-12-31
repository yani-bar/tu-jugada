export const games = [
  { name: "Quini 6", mode: "Tradicional", min: 0, max: 45, size: 6 },
  { name: "Loto Plus", mode: "Tradicional", min: 0, max: 45, size: 6 },
  { name: "Brinco", mode: "Tradicional", min: 0, max: 39, size: 6 },
  { name: "Telekino", mode: "Sorteo principal", min: 1, max: 25, size: 15 },
];
export function sample(game: number, random = Math.random) {
  const { min, max, size } = games[game];
  const pool = Array.from({ length: max - min + 1 }, (_, i) => i + min);
  return Array.from(
    { length: size },
    () => pool.splice(Math.floor(random() * pool.length), 1)[0],
  ).sort((a, b) => a - b);
}
export type Draw = { date: string; id: number; numbers: number[] };
export interface ResultsSource {
  history(game: number): Draw[];
}
export const demo: ResultsSource = {
  history(game) {
    let seed = 12987 + game;
    return Array.from({ length: 30 }, (_, i) => ({
      date: new Date(Date.UTC(2026, 4, 17 - 7 * i)).toISOString().slice(0, 10),
      id: [3372, 3884, 1350, 2429][game] - i,
      numbers: sample(
        game,
        () => (seed = (seed * 16807) % 2147483647) / 2147483647,
      ),
    }));
  },
};
export function frequencies(draws: Draw[]) {
  const counts = new Map<number, number>();
  for (const draw of draws)
    for (const n of draw.numbers) counts.set(n, (counts.get(n) || 0) + 1);
  return [...counts].sort(([a, x], [b, y]) => y - x || a - b);
}
