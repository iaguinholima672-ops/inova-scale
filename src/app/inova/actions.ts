"use server";

import { field, result, uuid } from "@/lib/inova/forms";
import { requireAdmin } from "@/lib/inova/supabase";

function storePage(id: string) {
  return `/inova/lojas/${id}`;
}

export async function saveStore(form: FormData) {
  const db = await requireAdmin();
  const id = field(form, "id");
  if (id && !uuid.test(id)) result("/inova/lojas/nova", "Estabelecimento inválido.");

  const name = field(form, "name");
  const slug = field(form, "slug", 63).toLowerCase();
  const path = id ? storePage(id) : "/inova/lojas/nova";
  if (!name || !/^[a-z0-9][a-z0-9-]{1,62}$/.test(slug)) {
    result(path, "Informe o nome da loja e um endereço válido.");
  }

  const profile = {
    name,
    slug,
    subtitle: field(form, "subtitle"),
    location: field(form, "location"),
    hours: field(form, "hours"),
  };
  const query = id
    ? db.from("inova_stores").update(profile).eq("id", id)
    : db.from("inova_stores").insert({ ...profile, active: false });

  const { data, error } = await query.select("id").maybeSingle();
  if (error?.code === "23505") result(path, "Esse endereço de cardápio já está em uso.");
  if (error || !data) result(path, "Não foi possível salvar o estabelecimento.");
  if (id) result(path, "Dados do estabelecimento salvos.");
  result(storePage(data.id), "Loja criada. Vincule o responsável e publique o cardápio quando estiver pronto.");
}

export async function setStorePublication(form: FormData) {
  const db = await requireAdmin();
  const id = field(form, "store");
  const operation = field(form, "operation");
  if (!uuid.test(id) || !["publish", "unpublish"].includes(operation)) result("/inova", "Operação inválida.");

  const active = operation === "publish";
  const { data, error } = await db.from("inova_stores").update({ active })
    .eq("id", id).select("id").maybeSingle();
  if (error || !data) result(storePage(id), "Não foi possível alterar a publicação.");
  result(storePage(id), active ? "Cardápio publicado." : "Cardápio retirado do ar.");
}

export async function assignOwner(form: FormData) {
  const db = await requireAdmin();
  const store = field(form, "store");
  const email = field(form, "email", 254);
  if (!uuid.test(store)) result("/inova", "Estabelecimento inválido.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) result(storePage(store), "Informe um e-mail válido.");

  const { error } = await db.rpc("inova_assign_owner", { target: store, owner_email: email });
  if (error?.code === "P0002") result(storePage(store), "Nenhuma conta verificada foi encontrada para esse e-mail.");
  result(storePage(store), error ? "Não foi possível conceder o acesso." : "Acesso à gestão concedido.");
}

export async function revokeOwner(form: FormData) {
  const db = await requireAdmin();
  const store = field(form, "store");
  const user = field(form, "user");
  if (!uuid.test(store)) result("/inova", "Estabelecimento inválido.");
  if (!uuid.test(user)) result(storePage(store), "Responsável inválido.");

  const { error } = await db.from("inova_members").delete().eq("store_id", store).eq("user_id", user);
  result(storePage(store), error ? "Não foi possível revogar o acesso." : "Vínculo do responsável removido.");
}
