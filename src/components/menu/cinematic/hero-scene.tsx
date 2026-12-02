"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { formatBRL, type Dish } from "@/lib/menu-types";
import { ArrowIcon } from "../arrow-icon";

type Props = {
  dish?: Dish;
  onExplore: () => void;
  onDetails: (dish: Dish) => void;
};

const easing = [0.2, 0.75, 0.25, 1] as const;

export function HeroScene({ dish, onExplore, onDetails }: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 145, damping: 24, restDelta: 0.001 });
  const imageY = useTransform(progress, [0, 1], ["-7%", "16%"]);
  const imageScale = useTransform(progress, [0, 1], [1.03, 1.22]);
  const imageRotation = useTransform(progress, [0, 1], [-2.5, 4]);
  const glowX = useTransform(progress, [0, 1], ["-10%", "23%"]);
  const reveal = (delay: number) => ({
    initial: reduced ? false as const : { opacity: 0.25, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : 0.68, delay: reduced ? 0 : delay, ease: easing },
  });

  return (
    <section ref={ref} id="destaque" className="menu-hero" data-photo={Boolean(dish?.image)} aria-label="Destaque do cardápio">
      <motion.div className="menu-hero-glow" aria-hidden="true" style={reduced ? undefined : { x: glowX }} />
      {dish?.image && (
        <div className="menu-hero-media">
          <motion.div className="menu-hero-image"
            initial={reduced ? false : { opacity: 0.25, x: 65 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: reduced ? 0 : 1.04, ease: easing }}
            style={reduced ? undefined : { y: imageY, scale: imageScale, rotate: imageRotation }}
          >
            <Image src={dish.image} alt={dish.imageAlt ?? dish.name} fill preload
              unoptimized={dish.image.startsWith("/api/inova/photo/")}
              sizes="(min-width: 1100px) 640px, (min-width: 761px) 58vw, 68vw" className="object-cover" />
          </motion.div>
        </div>
      )}
      <div className="menu-hero-copy">
        {dish && <motion.p className="menu-kicker menu-feature-label" {...reveal(0.06)}>Destaque da casa</motion.p>}
        <motion.h2 className="ix-display" {...reveal(0.15)}>{dish?.name ?? "Escolha seu prato"}</motion.h2>
        {dish && <motion.p className="menu-hero-price" {...reveal(0.24)}>{formatBRL(dish.price)}</motion.p>}
        <motion.button
          type="button"
          className="menu-primary"
          onClick={dish ? () => onDetails(dish) : onExplore}
          whileTap={reduced ? undefined : { scale: 0.95 }}
          {...reveal(0.32)}
        >
          {dish ? "Ver prato" : "Explorar cardápio"} <ArrowIcon />
        </motion.button>
      </div>
    </section>
  );
}
