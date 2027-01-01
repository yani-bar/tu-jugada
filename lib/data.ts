export const games = [
  { name: "Quini 6", mode: "Tradicional", min: 0, max: 45, size: 6 },
  { name: "Loto Plus", mode: "Tradicional", min: 0, max: 45, size: 6 },
  { name: "Brinco", mode: "Tradicional", min: 0, max: 39, size: 6 },
  { name: "Telekino", mode: "Sorteo principal", min: 1, max: 25, size: 15 },
  ...["Provincia", "Ciudad"].flatMap((region) =>
    ["Matutina", "Nocturna"].map((mode) => ({
      name: "Quiniela " + region + " · " + mode,
      mode: "Últimas dos cifras",
      min: 0,
      max: 99,
      size: 20,
    })),
  ),
  { name: "Rekino", mode: "Segundo sorteo", min: 1, max: 25, size: 15 },
];
export const quiniela = (g: number) => g >= 4 && g <= 7;
export const carton = (g: number) => g === 3 || g === 8;
export function sample(game: number, random = Math.random) {
  const { min, max, size } = games[game];
  const pool = Array.from({ length: max - min + 1 }, (_, i) => i + min);
  return Array.from(
    { length: size },
    () => pool.splice(Math.floor(random() * pool.length), 1)[0],
  ).sort(quiniela(game) ? () => 0 : (a, b) => a - b);
}
export type Draw = {
  url?: string;
  updated?: string;
  firstPrize?: string;
  date: string;
  id: number;
  numbers: number[];
};
export interface ResultsSource {
  history(game: number): Draw[];
}
export const demo: ResultsSource = {
  history(game) {
    let seed = 12987 + game;
    return Array.from({ length: 30 }, (_, i) => ({
      date: new Date(Date.UTC(2026, 4, 17 - 7 * i)).toISOString().slice(0, 10),
      id: [3372, 3884, 1350, 2429, 5500, 5501, 8800, 8801, 2429][game] - i,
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
    for (const n of new Set(draw.numbers))
      counts.set(n, (counts.get(n) || 0) + 1);
  return [...counts].sort(([a, x], [b, y]) => y - x || a - b);
}

export function argentinaDay(date = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(date);
}
// Un mismo cartón participa en las dos extracciones.
export function daily(day: string, game: number) {
  const key = carton(game) ? 3 : game;
  let seed = (Number(day.replaceAll("-", "")) * 31 + key + 1) % 2147483647;
  return sample(
    key,
    () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  ).slice(0, quiniela(game) ? 3 : games[game].size);
}
