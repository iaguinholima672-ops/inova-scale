function readConfig(rawUrl: string | undefined, rawKey: string | undefined) {
  const url = rawUrl?.trim();
  const key = rawKey?.trim();
  if (!url || !key || /[^\x21-\x7e]/.test(key)) return null;

  const parsed = URL.parse(url);
  if (!parsed || !/^https?:\/\//i.test(url) || parsed.username || parsed.password || parsed.search || parsed.hash) return null;
  return { url: parsed.href, key };
}

export function supabaseConfig() {
  return readConfig(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY)
    ?? readConfig(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}
