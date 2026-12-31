import { createClient } from "@supabase/supabase-js";
import { settings } from "./config";

// Las lecturas públicas nunca utilizan cookies de sesión ni privilegios administrativos.
export function serverClient() {
  const config = settings();
  if (!config) return null;
  return createClient(config.url, config.key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          cache: "no-store",
          signal: AbortSignal.timeout(6000),
        }),
    },
  });
}
