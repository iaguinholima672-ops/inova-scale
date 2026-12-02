"use client";

import { motion, useReducedMotion } from "motion/react";
import type { BagApi } from "@/lib/bag-types";

type BagFabProps = {
  count: BagApi["count"];
  onOpen: () => void;
  hidden?: boolean;
};

function BagIcon() {
  return (
    <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 10V6a3 3 0 0 1 6 0v4" />
    </svg>
  );
}

export function BagFab({ count, onOpen, hidden = false }: BagFabProps) {
  const reduced = useReducedMotion();
  const label = `Abrir sacola com ${count} ${count === 1 ? "item" : "itens"}`;

  return (
    <>
      <button className="header-cart" type="button" onClick={onOpen} aria-label={label} hidden={hidden}>
        <BagIcon />
        <span>Sacola</span>
        <span className="header-cart-count">{count}</span>
      </button>
      <nav className="menu-mobile-nav" aria-label="Navegação rápida" hidden={hidden}>
        <a href="#topo" className="menu-nav-home">
          <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
          </svg>
          Início
        </a>
        <a href="#cardapio">
          <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 15h16M3 19h18M6 15a6 6 0 1 1 12 0M12 7V5" />
          </svg>
          Pratos
        </a>
        <button type="button" className="mobile-cart-bar" onClick={onOpen} aria-label={label}>
          <BagIcon />
          {count > 0 && (
            <motion.span className="mobile-cart-count" key={count}
              initial={reduced ? false : { scale: 0.45 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 560, damping: 16 }}
            >{count}</motion.span>
          )}
          Sacola
        </button>
      </nav>
    </>
  );
}
