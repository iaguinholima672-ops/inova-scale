"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { DishModelViewer } from "../model-viewer";
import { formatBRL, type Dish } from "@/lib/menu-types";

type Props = {
  dish: Dish;
  onClose: () => void;
  onAdd: (dish: Dish, quantity: number) => void;
};

export function DishDetails({ dish, onClose, onAdd }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [quantity, setQuantity] = useState(1);
  const [showModel, setShowModel] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    const previousFocus = document.activeElement;
    element?.showModal();
    return () => {
      element?.close();
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="dish-details-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="ix-dish-dialog fixed inset-x-0 bottom-0 top-auto mx-auto max-h-[92dvh] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-t-3xl bg-[var(--ix-surface)] text-[var(--ix-fg)] backdrop:bg-black/75 sm:inset-y-0 sm:my-auto sm:w-[calc(100%-2rem)] sm:rounded-3xl"
    >
      <div className={`relative ${dish.image || showModel ? "md:grid md:grid-cols-[1fr_1fr]" : ""}`}>
        {showModel && dish.modelUrl ? <DishModelViewer source={dish.modelUrl} name={dish.name} /> : dish.image && (
          <div className="relative aspect-[16/9] md:aspect-auto md:min-h-[420px]">
            <Image src={dish.image} unoptimized={dish.image.startsWith("/api/inova/photo/")} alt={dish.imageAlt ?? dish.name} fill sizes="(min-width: 920px) 448px, (min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
        )}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 min-h-11 rounded-full bg-black/80 px-4 text-sm font-semibold text-white"
        >
          Fechar
        </button>
        <div className={`px-5 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8 md:pt-16 md:pb-10 ${dish.image ? "" : "mt-12"}`}>
          <p className="text-sm text-[var(--ix-accent)]">{dish.category}</p>
          <h2 id="dish-details-title" className="ix-display mt-2 text-4xl">{dish.name}</h2>
          <p className="mt-3 text-[var(--ix-muted)]">{dish.description}</p>
          <p className="mt-4 text-lg font-semibold">{formatBRL(dish.price)}</p>
          {dish.modelUrl && (
            <button type="button" aria-pressed={showModel} onClick={() => setShowModel((current) => !current)}
              className="mt-4 min-h-11 rounded-full border border-[var(--ix-line)] px-4 text-sm font-semibold text-[var(--ix-accent)]">
              {showModel ? (dish.image ? "Voltar à foto" : "Fechar visualização 3D") : "Ver prato em 3D"}
            </button>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div role="group" aria-label="Quantidade" className="flex items-center gap-3">
              <button type="button" onClick={() => setQuantity(quantity - 1)} disabled={quantity === 1} aria-label="Diminuir quantidade" className="size-11 rounded-full border border-[var(--ix-line)] disabled:opacity-50">−</button>
              <output aria-label="Unidades">{quantity}</output>
              <button type="button" onClick={() => setQuantity(quantity + 1)} aria-label="Aumentar quantidade" className="size-11 rounded-full border border-[var(--ix-line)]">+</button>
            </div>
            <button type="button" onClick={() => onAdd(dish, quantity)} className="min-h-12 rounded-full px-5 font-semibold ix-dish-action">
              Adicionar à sacola · {formatBRL(dish.price * quantity)}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
