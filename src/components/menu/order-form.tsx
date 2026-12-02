"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { placeOrder } from "@/app/cardapio/[slug]/actions";
import type { BagApi } from "@/lib/bag-types";

export function OrderForm({ slug, bag, onSending }: { slug: string; bag: BagApi; onSending: (sending: boolean) => void }) {
  const request = useRef<{ id: string; payload: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [order, setOrder] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const customer = String(new FormData(event.currentTarget).get("customer") ?? "");
    const lines = bag.lines.map(({ dish, quantity }) => ({ id: dish.id, quantity }));
    const payload = JSON.stringify([customer.trim(), lines]);
    if (request.current?.payload !== payload) request.current = { id: crypto.randomUUID(), payload };
    const key = request.current.id;
    onSending(true);
    setError("");
    setOrder("");
    startTransition(async () => {
      try {
        const response = await placeOrder(slug, key, customer, lines);
        if (response.id) {
          setOrder(response.id);
          bag.clear();
          request.current = null;
        } else setError(response.error ?? "Não foi possível enviar o pedido.");
      } catch {
        setError("A conexão falhou. Tente novamente com a mesma sacola.");
      } finally {
        onSending(false);
      }
    });
  }

  return (
    <>
      {order && <p role="status">Pedido {order} recebido pelo estabelecimento.</p>}
      {error && <p role="alert">{error}</p>}
      {bag.count > 0 && <form onSubmit={submit} className="grid gap-2">
        <label className="grid gap-2">
          Nome para o pedido
          <input className="min-h-11 rounded-lg border border-current bg-transparent px-3" name="customer" autoComplete="name" minLength={2} maxLength={100} required />
        </label>
        <button className="checkout-button" type="submit" disabled={pending}>
          {pending ? "Enviando…" : "Enviar pedido"}
        </button>
      </form>}
    </>
  );
}
