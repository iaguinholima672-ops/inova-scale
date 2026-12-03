"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { placeOrder } from "@/app/cardapio/[slug]/actions";
import type { BagApi } from "@/lib/bag-types";
import { formatBRL } from "@/lib/menu-types";

export type OrderRequest = { id: string; payload: string } | null;

export function OrderForm({ slug, bag, onSending, getRequestId, onReceipt }: {
  slug: string;
  bag: BagApi;
  onSending: (sending: boolean) => void;
  getRequestId: (payload: string) => string;
  onReceipt: (id: string) => void;
}) {
  const inFlight = useRef(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [customer, setCustomer] = useState("");
  const [review, setReview] = useState(false);
  const reviewButton = useRef<HTMLButtonElement>(null);
  const customerInput = useRef<HTMLInputElement>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || !bag.count || customer.trim().length < 2) return;
    setError("");
    if (!review) {
      setReview(true);
      requestAnimationFrame(() => reviewButton.current?.focus());
      return;
    }
    const lines = bag.lines.map(({ dish, quantity }) => ({ id: dish.id, quantity }));
    if (lines.length > 30) {
      setError("Envie até 30 produtos diferentes por pedido.");
      return;
    }
    const name = customer.trim();
    const payload = JSON.stringify([name, lines]);
    const key = getRequestId(payload);
    inFlight.current = true;
    onSending(true);
    startTransition(async () => {
      try {
        const response = await placeOrder(slug, key, name, lines);
        if (response.id) {
          onReceipt(response.id);
          setCustomer("");
          setReview(false);
          bag.clear();
        } else setError(response.error ?? "Não foi possível enviar o pedido.");
      } catch {
        setError("A conexão falhou. Tente novamente com a mesma sacola e o mesmo nome.");
      } finally {
        inFlight.current = false;
        onSending(false);
      }
    });
  }

  if (!bag.count) return null;
  return (
    <form onSubmit={submit} className="grid gap-2" aria-label="Finalizar pedido">
      {error && <p role="alert" className="order-flow-note">{error}</p>}
      {review ? (
        <>
          <p className="order-flow-note"><strong>Confira o pedido de {customer.trim()}.</strong><br />Total exibido: {formatBRL(bag.subtotal)}. Após confirmar, o pedido vai para o estabelecimento. Não há cobrança online.</p>
          <button ref={reviewButton} className="checkout-button" type="submit" disabled={pending}>{pending ? "Enviando…" : "Confirmar e enviar pedido"}</button>
          <button className="bag-clear-button" type="button" disabled={pending} onClick={() => {
            setReview(false);
            requestAnimationFrame(() => customerInput.current?.focus());
          }}>Alterar nome</button>
        </>
      ) : (
        <>
          <label className="order-flow-note grid gap-2">
            Nome para o pedido
            <input ref={customerInput} className="min-h-11 rounded-lg border border-current bg-transparent px-3" name="customer" autoComplete="name" minLength={2} maxLength={100} value={customer} onChange={(event) => setCustomer(event.target.value)} required />
          </label>
          <button className="checkout-button" type="submit">Conferir pedido</button>
          <p className="order-flow-note">Você revisa antes de enviar. Nenhum pagamento é feito pelo cardápio.</p>
        </>
      )}
    </form>
  );
}
