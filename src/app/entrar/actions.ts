"use server";

import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { sessionDatabase } from "@/lib/inova/supabase";

export async function signIn(form: FormData) {
  const db = await sessionDatabase();
  if (!db) redirect("/entrar?erro=config");
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password || email.length > 254 || password.length > 256) redirect("/entrar?erro=login");
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) redirect(isAuthRetryableFetchError(error) || error.status === 429
    ? "/entrar?erro=servico"
    : "/entrar?erro=login");
  const { data, error: permissionError } = await db.rpc("inova_is_admin");
  if (permissionError) {
    console.error("Falha na consulta de permissões do INOVA SCALE", permissionError.code);
    redirect("/entrar?erro=permissoes");
  }
  redirect(data === true ? "/inova" : "/gestao");
}

export async function signOut() {
  const db = await sessionDatabase();
  await db?.auth.signOut({ scope: "local" });
  redirect("/entrar");
}
