"use server";

import { randomUUID } from "node:crypto";
import { field, result, uuid } from "@/lib/inova/forms";
import { requireStore } from "@/lib/inova/permissions";

export async function saveProduct(form: FormData) {
  const store = field(form, "store");
  const db = await requireStore(store);
  const path = `/gestao?loja=${store}`;
  const id = field(form, "id");
  const name = field(form, "name");
  const category = field(form, "category", 80);
  const amount = field(form, "price").replace(",", ".");
  const price = Math.round(Number(amount) * 100);
  if (!name || !category || !/^\d+(\.\d{1,2})?$/.test(amount) ||
      !Number.isInteger(price) || price < 1 || price > 10000000 || (id && !uuid.test(id))) {
    result(path, "Confira o nome, a categoria e o preço.");
  }

  const photo = form.get("photo");
  let imagePath: string | undefined;
  if (photo instanceof File && photo.size > 0) {
    if (photo.size > 4 * 1024 * 1024) result(path, "A foto deve ter até 4 MB.");
    const magic = Buffer.from(await photo.slice(0, 12).arrayBuffer());
    const type = magic.subarray(0, 3).toString("hex") === "ffd8ff" ? "jpeg"
      : magic.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" ? "png"
      : magic.toString("ascii", 0, 4) === "RIFF" && magic.toString("ascii", 8, 12) === "WEBP" ? "webp" : null;
    if (!type) result(path, "Envie uma foto JPEG, PNG ou WebP.");
    imagePath = `${store}/${randomUUID()}.${type}`;
    const { error } = await db.storage.from("inova-photos").upload(imagePath, photo, {
      contentType: `image/${type}`,
    });
    if (error) result(path, "Não foi possível enviar a foto.");
  }

  const input = {
    name, category, price_cents: price, description: field(form, "description", 1200),
    available: form.get("available") === "on", ...(imagePath && { image_path: imagePath }),
  };
  const { error, data } = await (id
    ? db.from("inova_products").update(input).eq("id", id).eq("store_id", store).select("id").maybeSingle()
    : db.from("inova_products").insert({ ...input, store_id: store }).select("id").single());
  result(path, error || !data ? "Não foi possível salvar o produto." : "Produto salvo.");
}

export async function updateOrder(form: FormData) {
  const store = field(form, "store");
  const db = await requireStore(store);
  const path = `/gestao?loja=${store}`;
  const status = field(form, "status");
  if (!["recebido", "preparando", "concluido", "cancelado"].includes(status)) result(path, "Status inválido.");
  const { data, error } = await db.from("inova_orders").update({ status })
    .eq("id", field(form, "id")).eq("store_id", store).select("id").maybeSingle();
  result(path, error || !data ? "Não foi possível atualizar o pedido." : "Pedido atualizado.");
}
