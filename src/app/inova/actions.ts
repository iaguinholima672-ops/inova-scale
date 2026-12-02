"use server";

import { field, result, uuid } from "@/lib/inova/forms";
import { requireAdmin } from "@/lib/inova/supabase";
import type { NoticeCode } from "./stores";

function notify(path: string, code: NoticeCode): never {
  result(path, code);
}

export async function saveStore(form: FormData) {
  const db = await requireAdmin();
  const id = field(form, "id");
  if (id && !uuid.test(id)) notify("/inova/lojas/nova", "invalid");

  const path = id ? `/inova/lojas/${id}` : "/inova/lojas/nova";
  const name = field(form, "name");
  const slug = field(form, "slug", 63).toLowerCase();
  if (!name || !/^[a-z0-9][a-z0-9-]{1,62}$/.test(slug)) notify(path, "invalid");

  const input = {
    name, slug, subtitle: field(form, "subtitle"), location: field(form, "location"),
    hours: field(form, "hours"), active: form.get("active") === "on",
  };
  const mutation = id ? db.from("inova_stores").update(input).eq("id", id) : db.from("inova_stores").insert(input);
  const { data, error } = await mutation.select("id").single();
  if (error?.code === "23505") notify(path, "duplicate");
  if (error || !data || typeof data.id !== "string" || !uuid.test(data.id)) notify(path, "save_error");
  notify(`/inova/lojas/${data.id}`, id ? "saved" : "created");
}

export async function assignOwner(form: FormData) {
  const db = await requireAdmin();
  const target = field(form, "store");
  if (!uuid.test(target)) notify("/inova", "owner_error");

  const path = `/inova/lojas/${target}`;
  const email = field(form, "email", 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) notify(path, "invalid_email");

  const { error } = await db.rpc("inova_assign_owner", { target, owner_email: email });
  notify(path, error ? "owner_error" : "owner_assigned");
}
