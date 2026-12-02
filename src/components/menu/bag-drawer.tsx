"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import type { BagApi } from "@/lib/bag-types";
import { OrderForm } from "./order-form";
import { formatBRL } from "@/lib/menu-types";

type BagDrawerProps = {
  bag: BagApi;
  open: boolean;
  onClose: () => void;
  restaurantName?: string;
  storeSlug?: string;
};

export function BagDrawer({
  bag,
  open,
  onClose,
  restaurantName,
  storeSlug,
}: BagDrawerProps) {
  const [sendingOrder, setSendingOrder] = useState(false);
  const dragStartY = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !sendingOrder) onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    const focusTimer = window.setTimeout(
      () => closeButtonRef.current?.focus(),
      80,
    );

    return () => {
      document.documentElement.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [onClose, open, sendingOrder]);

  if (!open) return null;

  function startDrag(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") dragStartY.current = event.clientY;
  }

  function endDrag(event: PointerEvent<HTMLElement>) {
    if (dragStartY.current === null) return;
    const deltaY = event.clientY - dragStartY.current;
    dragStartY.current = null;
    if (deltaY > 80 && !sendingOrder) onClose();
  }

  return (
    <div
      className="cart-overlay"
      role="presentation"
      onClick={sendingOrder ? undefined : onClose}
      data-testid="bag-backdrop"
    >
      <section
        className="cart-drawer is-bottom-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-dialog-title"
        onClick={(event) => event.stopPropagation()}
        onPointerDown={startDrag}
        onPointerUp={endDrag}
        onPointerCancel={() => {
          dragStartY.current = null;
        }}
      >
        <div className="bag-drag-handle" aria-hidden="true">
          <span />
        </div>
        <div className="drawer-heading">
          <div>
            <span className="order-overline">{restaurantName}</span>
            <h2 id="cart-dialog-title">Sua sacola</h2>
          </div>
          <button
            ref={closeButtonRef}
            className="drawer-close"
            type="button"
            onClick={onClose}
            disabled={sendingOrder}
            aria-label="Fechar sacola"
          >
            ×
          </button>
        </div>
        <div className="drawer-items">
          {bag.lines.length === 0 ? (
            <p className="empty-cart">
              Sua sacola está vazia. Escolha um prato para começar.
            </p>
          ) : (
            bag.lines.map(({ dish, quantity }) => (
              <div className="order-item" key={dish.id}>
                <div className="order-item-copy">
                  <strong>{dish.name}</strong>
                  <span>{formatBRL(dish.price)} · un.</span>
                </div>
                <div className="order-quantity">
                  <button
                    type="button"
                    onClick={() => bag.decrement(dish.id)}
                    disabled={sendingOrder}
                    aria-label={`Remover uma unidade de ${dish.name}`}
                  >
                    −
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    onClick={() => bag.increment(dish.id)}
                    disabled={sendingOrder}
                    aria-label={`Adicionar uma unidade de ${dish.name}`}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => bag.remove(dish.id)}
                    disabled={sendingOrder}
                    aria-label={`Remover ${dish.name} da sacola`}
                  >
                    ×
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="drawer-total">
          <span>{storeSlug ? "Subtotal" : "Subtotal demonstrativo"}</span>
          <strong>{formatBRL(bag.subtotal)}</strong>
        </div>
        {storeSlug && <OrderForm slug={storeSlug} bag={bag} onSending={setSendingOrder} />}
        <div className="bag-drawer-actions">
          <button
            className="bag-clear-button"
            type="button"
            onClick={bag.clear}
            disabled={bag.count === 0 || sendingOrder}
          >
            Esvaziar sacola
          </button>
        </div>
      </section>
    </div>
  );
}
