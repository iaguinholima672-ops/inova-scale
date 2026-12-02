"use server";

import { redirect } from "next/navigation";
import { sessionDatabase } from "@/lib/inova/supabase";

export async function signIn(form: FormData) {
  const db = await sessionDatabase();
  if (!db) redirect("/entrar?erro=config");
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password || email.length > 254 || password.length > 256) redirect("/entrar?erro=login");
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) redirect("/entrar?erro=login");
  const { data } = await db.rpc("inova_is_admin");
  redirect(data === true ? "/inova" : "/gestao");
}

export async function signOut() {
  const db = await sessionDatabase();
  await db?.auth.signOut({ scope: "local" });
  redirect("/entrar");
}
