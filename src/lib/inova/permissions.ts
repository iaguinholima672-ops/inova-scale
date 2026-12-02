import { redirect } from "next/navigation";
import { requireSession } from "./supabase";
import { uuid } from "./forms";

export async function requireStore(store: string) {
  const db = await requireSession();
  if (!uuid.test(store)) redirect("/gestao");
  const { data } = await db.rpc("inova_can_manage", { target: store });
  if (data !== true) redirect("/gestao");
  return db;
}
