export function getSupabaseEnv() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const rawPublishable = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();
  const rawSecret = (
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  )?.trim();

  const isPlaceholder = (val?: string) =>
    !val ||
    val.includes("your-project-ref") ||
    val.includes("your_key_here") ||
    val.includes("your_secret_key_here");

  const url = isPlaceholder(rawUrl) ? undefined : rawUrl;
  const publishableKey = isPlaceholder(rawPublishable)
    ? undefined
    : rawPublishable;
  const secretKey = isPlaceholder(rawSecret) ? undefined : rawSecret;

  return {
    url,
    publishableKey,
    secretKey,
    isConfigured: Boolean(url && publishableKey),
    hasSecretKey: Boolean(url && secretKey),
  };
}
