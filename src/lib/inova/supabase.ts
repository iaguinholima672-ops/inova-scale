import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { supabaseConfig } from "./supabase-config";

export { supabaseConfig } from "./supabase-config";

export function publicDatabase() {
  const config = supabaseConfig();
  return config && createClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function sessionDatabase() {
  const config = supabaseConfig();
  if (!config) return null;
  const jar = await cookies();
  return createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(values) {
        try {
          values.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          // The request proxy refreshes cookies for server-rendered pages.
        }
      },
    },
  });
}

export async function requireSession() {
  const db = await sessionDatabase();
  if (!db) redirect("/entrar");
  const { data } = await db.auth.getUser();
  if (!data.user) redirect("/entrar");
  return db;
}

export async function requireAdmin() {
  const db = await requireSession();
  const { data } = await db.rpc("inova_is_admin");
  if (data !== true) redirect("/gestao");
  return db;
}
