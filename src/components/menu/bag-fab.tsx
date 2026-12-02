"use client";

import { ArrowIcon } from "./arrow-icon";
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
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 10V6a3 3 0 0 1 6 0v4" />
        </svg>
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
        <ArrowIcon />
      </button>
    </>
  );
}
