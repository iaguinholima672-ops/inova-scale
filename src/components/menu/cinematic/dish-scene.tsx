"use client";

import { ArrowIcon } from "../arrow-icon";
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
      initial={reduced ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "20px" }}
      transition={{ duration: 0.42, delay: (index % 3) * 0.045 }}
    >
      <div className="menu-dish-link">
        {dish.image && (
          <div className="menu-dish-photo">
            <Image src={dish.image} alt={dish.imageAlt ?? dish.name} fill
              unoptimized={dish.image.startsWith("/api/inova/photo/")}
              sizes="(min-width: 1280px) 370px, (min-width: 1000px) 31vw, (min-width: 620px) 47vw, 94vw"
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
            <button type="button" className="menu-dish-arrow" onClick={() => onDetails(dish)} aria-label={`Ver detalhes de ${dish.name}`}>
              <ArrowIcon />
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
