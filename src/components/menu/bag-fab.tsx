"use client";

import type { BagApi } from "@/lib/bag-types";
import { formatBRL } from "@/lib/menu-types";

type BagFabProps = {
  count: BagApi["count"];
  subtotal: BagApi["subtotal"];
  onOpen: () => void;
  hidden?: boolean;
};

export function BagFab({
  count,
  subtotal,
  onOpen,
  hidden = false,
}: BagFabProps) {
  return (
    <>
      <button
        className="header-cart"
        type="button"
        onClick={onOpen}
        aria-label={`Abrir sacola com ${count} itens`}
        hidden={hidden}
      >
        <span className="bag-icon" aria-hidden="true">
          ⌑
        </span>
        <span>Sacola</span>
        <span className="header-cart-count">{count}</span>
      </button>
      <button
        className="mobile-cart-bar"
        type="button"
        onClick={onOpen}
        hidden={hidden}
      >
        <span className="mobile-cart-count">{count}</span>
        <span>Ver sacola</span>
        <strong>{formatBRL(subtotal)}</strong>
        <span aria-hidden="true">↗</span>
      </button>
    </>
  );
}
