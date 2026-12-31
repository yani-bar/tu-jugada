import { readDatabase } from "../../../lib/supabase/archive";
export const dynamic = "force-dynamic";
export async function GET() {
  const db = await readDatabase();
  const ok = db.connection === "Conectada";
  return Response.json(
    {
      supabase: db.connection,
      significados: db.meanings?.length ?? null,
      sorteos: ok ? Object.values(db.history).flat().length : null,
    },
    { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
