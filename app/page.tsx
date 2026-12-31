import { argentinaDay } from "../lib/data";
import { readFile } from "node:fs/promises";
import Home from "./client";
export const dynamic = "force-dynamic";
export default async function Page() {
  let archive = { history: {} };
  try {
    archive = JSON.parse(await readFile("storage/results.json", "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  return <Home initialDay={argentinaDay()} archive={archive} />;
}
