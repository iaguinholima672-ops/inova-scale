"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { DishModelViewer } from "../model-viewer";
import { formatBRL, type Dish } from "@/lib/menu-types";

type Props = {
  dish: Dish;
  onClose: () => void;
  onAdd: (dish: Dish, quantity: number) => void;
};

export function DishDetails({ dish, onClose, onAdd }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const exitTimer = useRef<number | undefined>(undefined);
  const reduced = useReducedMotion();
  const [quantity, setQuantity] = useState(1);
  const [showModel, setShowModel] = useState(() => Boolean(dish.modelUrl));
  const [closing, setClosing] = useState(false);
  const visual = Boolean(dish.image || dish.modelUrl);

  useEffect(() => {
    const element = dialog.current;
    const previousFocus = document.activeElement;
    element?.showModal();
    closeButton.current?.focus();
    return () => {
      window.clearTimeout(exitTimer.current);
      element?.close();
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  function dismiss() {
    if (exitTimer.current !== undefined) return;
    if (reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    setClosing(true);
    exitTimer.current = window.setTimeout(onClose, 220);
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="dish-details-title"
      aria-busy={closing}
      onCancel={(event) => { event.preventDefault(); dismiss(); }}
      className="ix-dish-dialog"
      data-closing={closing}
    >
      <div className="dish-detail-layout" data-visual={visual}>
        {visual && (
          <div className="dish-detail-media" data-model={showModel}>
            {showModel && dish.modelUrl ? (
              <DishModelViewer source={dish.modelUrl} name={dish.name} poster={dish.image || undefined} tableAR illustrative={dish.modelIllustrative} />
            ) : dish.image && (
              <Image src={dish.image} unoptimized={dish.image.startsWith("/api/inova/photo/")}
                alt={dish.imageAlt ?? dish.name} fill sizes="(min-width: 920px) 448px, (min-width: 761px) 50vw, 100vw" />
            )}
          </div>
        )}
        <button ref={closeButton} type="button" onClick={dismiss} className="dish-detail-back" aria-label="Fechar detalhes do prato">
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="m14 6-6 6 6 6" />
          </svg>
        </button>
        <div className="dish-detail-panel">
          <div className="dish-detail-info">
            <p className="menu-kicker">{dish.category}</p>
            <h2 id="dish-details-title" className="ix-display">{dish.name}</h2>
            <p className="dish-detail-price">{formatBRL(dish.price)}</p>
            {dish.description && <p className="dish-detail-description">{dish.description}</p>}
            {Boolean(dish.ingredients?.length) && <div className="dish-detail-description">
              <strong>Ingredientes</strong>
              <p>{dish.ingredients?.join(", ")}.</p>
            </div>}
            {!showModel && dish.photoIllustrative && <p className="dish-detail-description">Imagem ilustrativa gerada. A apresentação real pode variar.</p>}
            {showModel && dish.modelIllustrative && <p className="dish-detail-description">Modelo ilustrativo da demonstração.</p>}
            {showModel && dish.modelUrl && (
              <p className="dish-detail-description">Arraste para girar. Em um celular compatível, toque em <strong>Ver na minha mesa</strong> e aponte para uma superfície plana.</p>
            )}
            {dish.modelUrl && (
              <button type="button" aria-pressed={showModel} onClick={() => setShowModel((current) => !current)} className="dish-detail-model">
                <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
                  <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5M12 12v9" />
                </svg>
                {showModel ? (dish.image ? "Voltar à foto" : "Fechar visualização 3D") : "Ver prato em 3D"}
              </button>
            )}
          </div>
          <div className="dish-detail-actions">
            <div role="group" aria-label="Quantidade" className="dish-detail-quantity">
              <button type="button" onClick={() => setQuantity((value) => value - 1)} disabled={quantity === 1} aria-label="Diminuir quantidade">−</button>
              <output aria-label="Unidades">{quantity}</output>
              <button type="button" onClick={() => setQuantity((value) => value + 1)} disabled={quantity === 50} aria-label="Aumentar quantidade">+</button>
            </div>
            <button type="button" disabled={closing} className="ix-dish-action" onClick={() => {
              if (exitTimer.current !== undefined) return;
              onAdd(dish, quantity);
              dismiss();
            }}>
              <span>Adicionar à sacola</span> <strong>{formatBRL(dish.price * quantity)}</strong>
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
