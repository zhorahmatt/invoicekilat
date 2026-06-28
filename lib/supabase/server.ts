import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const isConfigured = Boolean(URL && ANON);

/** Server client bound to request cookies (auth-ready for a later login pass). */
export async function getServerClient() {
  if (!isConfigured) return null;
  const cookieStore = await cookies();
  return createServerClient(URL!, ANON!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(toSet) {
        try {
          toSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component — safe to ignore, middleware refreshes sessions.
        }
      },
    },
  });
}

/** Service-role client for writes in route handlers. Never import into client code. */
export function getAdminClient() {
  if (!URL || !SERVICE) return null;
  return createServerClient(URL, SERVICE, {
    cookies: { getAll: () => [], setAll: () => {} },
  });
}
