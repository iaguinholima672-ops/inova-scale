"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { formatBRL, type Dish } from "@/lib/menu-types";

type Props = {
  dish: Dish;
  index: number;
  onDetails: (dish: Dish) => void;
};

export function DishScene({ dish, index, onDetails }: Props) {
  const reduced = useReducedMotion();

  return (
    <motion.article
      className="menu-dish"
      initial={reduced ? false : { opacity: 0.4, y: 24, scale: 0.965 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "20px" }}
      transition={{ duration: reduced ? 0 : 0.62, delay: reduced ? 0 : Math.min(index, 3) * 0.085, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <div className="menu-dish-link">
        {dish.image && (
          <div className="menu-dish-photo">
            <Image src={dish.image} alt={dish.imageAlt ?? dish.name} fill
              unoptimized={dish.image.startsWith("/api/inova/photo/")}
              sizes="(min-width: 1280px) 370px, (min-width: 1000px) 31vw, (min-width: 620px) 40vw, 47vw"
              className="object-cover" />
            {dish.badge && <span className="menu-dish-badge">{dish.badge}</span>}
          </div>
        )}
        <div className="menu-dish-copy">
          <p className="menu-kicker">{dish.category}</p>
          <h3 className="ix-display">{dish.name}</h3>
          {dish.description && <p className="menu-dish-description">{dish.description}</p>}
          <div className="menu-dish-bottom">
            <strong>{formatBRL(dish.price)}</strong>
            {dish.modelUrl && <span className="menu-dish-3d" aria-label="Prato disponível em 3D">3D</span>}
            <button type="button" className="menu-dish-open" onClick={() => onDetails(dish)} aria-label={`Ver detalhes de ${dish.name}`}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
