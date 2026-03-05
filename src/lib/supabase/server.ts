import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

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
 * Server client for Supabase.
 * Use this in Server Components, Route Handlers, and Server Actions.
 * It reads and writes cookies so auth state is correct on the server.
 */
export async function createServerSupabaseClient() {
  const cookieStore = await cookies();

  return createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Ignore when called from a Server Component (e.g. during render)
        }
      },
    },
  });
}
