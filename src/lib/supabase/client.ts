import { createBrowserClient } from "@supabase/ssr";

/**
 * Returns the Supabase URL from environment variables.
 * Throws if not set so we fail fast in development.
 */
function getSupabaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) {
    throw new Error(
      "Missing environment variable: NEXT_PUBLIC_SUPABASE_URL. Add it to .env.local."
    );
  }
  return url;
}

/**
 * Returns the Supabase anon key from environment variables.
 * Throws if not set so we fail fast in development.
 */
function getSupabaseAnonKey(): string {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!key) {
    throw new Error(
      "Missing environment variable: NEXT_PUBLIC_SUPABASE_ANON_KEY. Add it to .env.local."
    );
  }
  return key;
}

/**
 * Browser client for Supabase.
 * Use this in Client Components ("use client") where you need to call Supabase
 * from the browser (e.g. realtime, client-side mutations).
 */
export function createBrowserSupabaseClient() {
  return createBrowserClient(getSupabaseUrl(), getSupabaseAnonKey());
}
