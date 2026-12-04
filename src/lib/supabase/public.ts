import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./config";

/**
 * Cookie-free public Supabase client for cacheable/ISR storefront reads.
 * Relies strictly on public RLS policies (`is_published = true`, etc.).
 */
export function createPublicClient() {
  const { url, publishableKey } = getSupabaseEnv();
  if (!url || !publishableKey) {
    return null;
  }

  return createSupabaseClient(url, publishableKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
