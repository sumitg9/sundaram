import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./config";

/**
 * Server-only privileged client for administrative tasks (user role management,
 * enquiry notifications, audit writes). Never import into client components.
 */
export function createAdminClient() {
  const { url, secretKey } = getSupabaseEnv();
  if (!url || !secretKey) {
    return null;
  }

  return createSupabaseClient(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
