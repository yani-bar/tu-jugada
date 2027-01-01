import { merge, sqlBatch } from "../lib/import.ts";
export { merge };
import { approvedURL } from "../lib/sources.ts";
import { readFile, writeFile, rename, mkdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";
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
    const [arg, path] = process.argv.slice(2);
    const publish = arg === "--sql";
    const file = publish ? path : arg;
    if (publish) {
      const batch = [];
      if (file) batch.push(...JSON.parse(await readFile(file, "utf8")));
      else
        for (const [key, url] of Object.entries(
          JSON.parse(process.env.AUTHORIZED_FEEDS || "{}"),
        ))
          batch.push(...(await download(Number(key), url)));
      console.log(sqlBatch(batch).sql);
      return;
    }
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
    if (process.argv[2] === "--sql") {
      console.error(e.message);
      process.exitCode = 1;
      return;
    }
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
