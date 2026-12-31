import { quiniela, games } from "../lib/data.ts";
import { approvedURL } from "../lib/sources.ts";
import { readFile, writeFile, rename, mkdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";
export function merge(history, items) {
  if (!Array.isArray(items) || !items.length) throw Error("Sin resultados");
  const next = structuredClone(history);
  for (const { game, date, id, numbers, url, verified } of items) {
    const rule = games[game];
    if (
      !Number.isInteger(game) ||
      !rule ||
      verified !== true ||
      !Number.isSafeInteger(id) ||
      id <= 0 ||
      !/^\d{4}-\d\d-\d\d$/.test(date) ||
      new Date(date).toISOString().slice(0, 10) !== date ||
      new Date(date) > new Date()
    )
      throw Error("Identificación, fecha o verificación inválida");
    approvedURL(game, url);
    if (
      !Array.isArray(numbers) ||
      numbers.length !== rule.size ||
      numbers.some(
        (n) => !Number.isInteger(n) || n < rule.min || n > rule.max,
      ) ||
      (!quiniela(game) && new Set(numbers).size !== rule.size)
    )
      throw Error("Resultado incompleto o inválido");
    const rows = (next[game] ??= []);
    const old = rows.find((r) => r.id === id || r.date === date);
    if (old) {
      if (
        old.date !== date ||
        old.id !== id ||
        String(old.numbers) !== String(numbers)
      )
        throw Error("Conflicto con el histórico");
      continue;
    }
    rows.push({ date, id, numbers, url, updated: new Date().toISOString() });
    rows.sort((a, b) => b.date.localeCompare(a.date));
  }
  return next;
}
async function download(game, url) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(approvedURL(game, url), {
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw Error("HTTP " + response.status);
      const items = await response.json();
      if (items.some((item) => item.game !== game))
        throw Error("Juego incorrecto");
      return items;
    } catch (e) {
      console.error(new Date(), attempt, e.message);
      if (attempt === 3) throw e;
      await new Promise((r) => setTimeout(r, attempt * 2000));
    }
  }
}
async function execute() {
  await mkdir("storage", { recursive: true });
  let state = { history: {} };
  try {
    state = JSON.parse(await readFile("storage/results.json", "utf8"));
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  try {
    const file = process.argv[2];
    if (file)
      state.history = merge(
        state.history,
        JSON.parse(await readFile(file, "utf8")),
      );
    else {
      const feeds = JSON.parse(process.env.AUTHORIZED_FEEDS || "{}");
      if (!Object.keys(feeds).length) throw Error("Sin feeds autorizados");
      for (const [key, url] of Object.entries(feeds))
        state.history = merge(state.history, await download(Number(key), url));
    }
    state.error = null;
    state.checked = new Date().toISOString();
  } catch (e) {
    state.error =
      new Date().toISOString() + " · Importación fallida. Revisar el registro.";
    console.error(e.message);
    process.exitCode = 1;
  }
  await writeFile("storage/results.tmp", JSON.stringify(state));
  await rename("storage/results.tmp", "storage/results.json");
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await execute();
