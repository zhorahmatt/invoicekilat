import { createBrowserClient } from "@supabase/ssr";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isConfigured = Boolean(URL && ANON);

// Singleton browser client (createBrowserClient already memoizes internally).
export function getBrowserClient() {
  if (!isConfigured) return null;
  return createBrowserClient(URL!, ANON!);
}
