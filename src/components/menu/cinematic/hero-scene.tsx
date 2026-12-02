"use client";

import { ArrowIcon } from "../arrow-icon";
import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { formatBRL, type Dish, type Restaurant } from "@/lib/menu-types";

type Props = {
  restaurant: Restaurant;
  dish?: Dish;
  onExplore: () => void;
  onDetails: (dish: Dish) => void;
};

export function HeroScene({ restaurant, dish, onExplore, onDetails }: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "13%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);
  const imageRotation = useTransform(scrollYProgress, [0, 1], [-3, 2]);
  const hasPhoto = Boolean(dish?.image);

  return (
    <section ref={ref} className="menu-hero" data-photo={hasPhoto} aria-label="Abertura">
      {dish?.image && (
        <div className="menu-hero-media">
          <motion.div className="menu-hero-image" style={reduced ? undefined : { y: imageY, scale: imageScale, rotate: imageRotation }}
            initial={reduced ? false : { opacity: 0, x: 36 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>
            <Image src={dish.image} alt={dish.imageAlt ?? dish.name} fill preload
              unoptimized={dish.image.startsWith("/api/inova/photo/")}
              sizes="(min-width: 1100px) 720px, (min-width: 761px) 66vw, 100vw" className="object-cover" />
          </motion.div>
        </div>
      )}
      <motion.div
        className="menu-hero-copy"
        initial={reduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
      >
        {restaurant.subtitle && <p className="menu-kicker">{restaurant.subtitle}</p>}
        <h2 className="ix-display">Os sabores <em>da casa.</em></h2>
        <button type="button" className="menu-primary" onClick={onExplore}>
          Explorar o cardápio
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 4v15m-6-6 6 6 6-6" />
          </svg>
        </button>
      </motion.div>
      {dish && (
        <button type="button" className="menu-feature" onClick={() => onDetails(dish)}>
          <span><small>Em destaque</small><strong>{dish.name}</strong></span>
          <span>{formatBRL(dish.price)} <ArrowIcon /></span>
        </button>
      )}
    </section>
  );
}
