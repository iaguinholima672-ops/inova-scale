"use client";

import { useEffect, useRef } from "react";
import type { PointerEvent } from "react";
import type { BagApi } from "@/lib/bag-types";
import { formatBRL } from "@/lib/menu-types";

type BagDrawerProps = {
  bag: BagApi;
  open: boolean;
  onClose: () => void;
  onCheckout?: () => void;
  checkoutLabel?: string;
};

export function BagDrawer({
  bag,
  open,
  onClose,
  onCheckout,
  checkoutLabel = "Finalizar pedido",
}: BagDrawerProps) {
  const dragStartY = useRef<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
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
  }, [onClose, open]);

  if (!open) return null;

  function startDrag(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") dragStartY.current = event.clientY;
  }

  function endDrag(event: PointerEvent<HTMLElement>) {
    if (dragStartY.current === null) return;
    const deltaY = event.clientY - dragStartY.current;
    dragStartY.current = null;
    if (deltaY > 80) onClose();
  }

  return (
    <div
      className="cart-overlay"
      role="presentation"
      onClick={onClose}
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
            <span className="order-overline">LUME OSTERIA</span>
            <h2 id="cart-dialog-title">Sua sacola</h2>
          </div>
          <button
            ref={closeButtonRef}
            className="drawer-close"
            type="button"
            onClick={onClose}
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
                    aria-label={`Remover uma unidade de ${dish.name}`}
                  >
                    −
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    onClick={() => bag.increment(dish.id)}
                    aria-label={`Adicionar uma unidade de ${dish.name}`}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => bag.remove(dish.id)}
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
          <span>Subtotal demonstrativo</span>
          <strong>{formatBRL(bag.subtotal)}</strong>
        </div>
        <div className="bag-drawer-actions">
          <button
            className="bag-clear-button"
            type="button"
            onClick={bag.clear}
            disabled={bag.count === 0}
          >
            Esvaziar sacola
          </button>
          {onCheckout && (
            <button
              className="checkout-button"
              type="button"
              onClick={onCheckout}
            >
              {checkoutLabel}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
