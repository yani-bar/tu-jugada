import { readDatabase } from "../lib/supabase/archive";
import { argentinaDay } from "../lib/data";
import { readFile } from "node:fs/promises";
import Home from "./client";
export const dynamic = "force-dynamic";
export default async function Page() {
  let archive = await readDatabase();
  if (!Object.keys(archive.history).length)
    try {
      const local = JSON.parse(await readFile("storage/results.json", "utf8"));
      archive = {
        ...archive,
        history: local.history,
        error: local.error,
        checked: local.checked,
        local: true,
      };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  return <Home initialDay={argentinaDay()} archive={archive} />;
}
