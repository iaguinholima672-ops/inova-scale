"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "motion/react";
import { formatBRL } from "@/lib/menu-types";
import type { Dish } from "@/lib/menu-types";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

type Props = {
  dish: Dish;
  index: number;
  total: number;
  onAdd: (dish: Dish) => void;
};

export function DishScene({ dish, index, total, onAdd }: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ["-9%", "9%"]);
  const frameScale = useTransform(scrollYProgress, [0, 0.35, 0.65, 1], [0.86, 1, 1, 0.94]);
  const numberY = useTransform(scrollYProgress, [0, 1], ["22%", "-22%"]);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function handleAdd() {
    onAdd(dish);
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1400);
  }

  const flip = index % 2 === 1;
  const number = String(index + 1).padStart(2, "0");

  const shape = flip
    ? "rounded-b-[999px] rounded-t-[2rem]"
    : "rounded-t-[999px] rounded-b-[2rem]";
  const imageCol = flip
    ? "md:col-span-7 md:col-start-6 md:row-start-1"
    : "md:col-span-7 md:col-start-1 md:row-start-1";
  const textCol = flip
    ? "md:col-span-5 md:col-start-1 md:row-start-1"
    : "md:col-span-5 md:col-start-8 md:row-start-1";

  return (
    <section
      ref={ref}
      aria-label={dish.name}
      className="ix-scene relative flex min-h-[100svh] items-center overflow-hidden py-16 md:py-24"
    >
      <motion.span
        aria-hidden
        style={{
          fontSize: "min(62vw, 46rem)",
          ...(reduce ? {} : { y: numberY }),
        }}
        className={`ix-display pointer-events-none absolute top-[6%] select-none leading-none text-[var(--ix-fg)] opacity-[0.05] ${
          flip ? "right-[-4%]" : "left-[-4%]"
        }`}
      >
        {number}
      </motion.span>

      <div className="relative mx-auto grid w-full max-w-[1400px] grid-cols-1 items-center gap-8 px-5 md:grid-cols-12 md:gap-6 md:px-10">
        <motion.figure
          initial={{ opacity: 0, y: 80 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1.1, ease: EASE }}
          className={`relative mx-auto aspect-[4/4.7] w-full max-w-[560px] md:max-w-none md:aspect-[5/5.8] ${imageCol}`}
        >
          <motion.div
            style={reduce ? undefined : { scale: frameScale }}
            className={`relative h-full w-full overflow-hidden bg-[var(--ix-surface)] shadow-[0_50px_100px_-30px_rgba(0,0,0,0.9)] ${shape}`}
          >
            {dish.image ? (
              <motion.div
                style={reduce ? undefined : { y: imageY }}
                className="absolute inset-[-10%]"
              >
                <Image
                  src={dish.image}
                  alt={dish.imageAlt ?? dish.name}
                  fill
                  sizes="(min-width: 768px) 58vw, 92vw"
                  className="object-cover"
                />
              </motion.div>
            ) : null}
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
            />
          </motion.div>

          <span className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full border border-[var(--ix-fg)]/25 bg-black/40 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] backdrop-blur-sm">
            {number} / {String(total).padStart(2, "0")}
          </span>
        </motion.figure>
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          className={`relative z-10 ${textCol}`}
        >
          <motion.p
            variants={item}
            className="mb-4 flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--ix-accent)]"
          >
            <span>{dish.category}</span>
            {dish.badge ? (
              <span className="rounded-full border border-[var(--ix-accent)]/50 px-3 py-1 tracking-[0.18em]">
                {dish.badge}
              </span>
            ) : null}
          </motion.p>

          <motion.h2
            variants={item}
            className="ix-display text-[clamp(2.5rem,6vw,5.4rem)] leading-[0.95]"
          >
            {dish.name}
          </motion.h2>

          {dish.description ? (
            <motion.p
              variants={item}
              className="mt-5 max-w-[44ch] text-[15px] leading-relaxed text-[var(--ix-muted)] md:text-base"
            >
              {dish.description}
            </motion.p>
          ) : null}

          <motion.p variants={item} className="ix-display mt-6 text-4xl md:text-5xl">
            {formatBRL(dish.price)}
          </motion.p>

          <motion.div variants={item} className="mt-7 flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              onClick={handleAdd}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              aria-live="polite"
              className="relative inline-flex h-14 min-w-[210px] items-center justify-center overflow-hidden rounded-full bg-[var(--ix-accent)] px-7 text-[15px] font-semibold text-[#1a1208]"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={added ? "added" : "idle"}
                  initial={{ y: 16, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -16, opacity: 0 }}
                  transition={{ duration: 0.22, ease: EASE }}
                  className="inline-flex items-center gap-2"
                >
                  {added ? (
                    <>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      Adicionado
                    </>
                  ) : (
                    <>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M12 5v14" />
                        <path d="M5 12h14" />
                      </svg>
                      Adicionar à sacola
                    </>
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
