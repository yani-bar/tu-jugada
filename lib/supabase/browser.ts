"use client";
import { createBrowserClient } from "@supabase/ssr";
import { settings } from "./config";
export function browserClient() {
  const config = settings();
  return config ? createBrowserClient(config.url, config.key) : null;
}
