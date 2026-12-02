"use server";

import { field, result, uuid } from "@/lib/inova/forms";
import { requireAdmin } from "@/lib/inova/supabase";

export async function saveStore(form: FormData) {
  const db = await requireAdmin();
  const id = field(form, "id");
  const name = field(form, "name");
  const slug = field(form, "slug", 63).toLowerCase();
  if (!name || !/^[a-z0-9][a-z0-9-]{1,62}$/.test(slug) || (id && !uuid.test(id))) {
    result("/inova", "Informe um nome e um endereço válido.");
  }
  const input = {
    name, slug, subtitle: field(form, "subtitle"), location: field(form, "location"),
    hours: field(form, "hours"), active: form.get("active") === "on",
  };
  const { error } = await (id ? db.from("inova_stores").update(input).eq("id", id) : db.from("inova_stores").insert(input));
  result("/inova", error ? "Não foi possível salvar. Confira se o endereço já existe." : "Estabelecimento salvo.");
}

export async function assignOwner(form: FormData) {
  const db = await requireAdmin();
  const { error } = await db.rpc("inova_assign_owner", {
    target: field(form, "store"), owner_email: field(form, "email", 254),
  });
  result("/inova", error ? "Confirme se o e-mail já foi verificado no Supabase Auth." : "Acesso à gestão concedido.");
}
