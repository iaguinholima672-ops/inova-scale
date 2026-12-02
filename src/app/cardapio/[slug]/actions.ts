"use server";

import { uuid } from "@/lib/inova/forms";
import { publicDatabase } from "@/lib/inova/supabase";

export async function placeOrder(slug: string, request: string, customer: string, lines: { id: string; quantity: number }[]) {
  const db = publicDatabase();
  if (!db || !/^[a-z0-9][a-z0-9-]{1,62}$/.test(slug) || !uuid.test(request) || typeof customer !== "string" ||
      customer.trim().length < 2 || customer.trim().length > 100 || !Array.isArray(lines) || lines.length < 1 || lines.length > 30 ||
      lines.some((line) => !line || typeof line.id !== "string" || !uuid.test(line.id) || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 50)) {
    return { error: "Confira seu nome e as quantidades da sacola (até 50 unidades por produto)." };
  }
  const { data, error } = await db.rpc("inova_place_order", {
    store_slug: slug, request_key: request, customer_name: customer.trim(), cart: lines,
  });
  if (error || typeof data !== "string") return { error: "Não foi possível enviar. Confira a disponibilidade dos produtos ou tente novamente." };
  return { id: data.slice(0, 8) };
}
