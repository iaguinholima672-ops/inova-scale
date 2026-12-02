"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { formatBRL } from "@/lib/menu-types";
import type { Dish, Restaurant } from "@/lib/menu-types";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function splitName(name: string): string[] {
  const words = name.trim().split(/\s+/);
  if (words.length <= 1) return [name.trim()];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
}

function RevealLine({ text, delay }: { text: string; delay: number }) {
  return (
    <span className="block overflow-hidden pb-[0.1em]">
      <motion.span
        className="block"
        initial={{ y: "110%" }}
        animate={{ y: "0%" }}
        transition={{ duration: 1.1, ease: EASE, delay }}
      >
        {text}
      </motion.span>
    </span>
  );
}

type Props = {
  restaurant: Restaurant;
  dish?: Dish;
  onExplore: () => void;
};

export function HeroScene({ restaurant, dish, onExplore }: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const plateY = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);
  const plateScale = useTransform(scrollYProgress, [0, 1], [1, 1.22]);
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", "-28%"]);
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  const lines = splitName(restaurant.name);
  const longest = Math.max(...lines.map((l) => l.length), 1);
  const vw = Math.min(18, 150 / longest);

  return (
    <section
      ref={ref}
      aria-label="Abertura"
      className="ix-scene relative h-[100svh] min-h-[620px] w-full overflow-hidden"
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 70% 40%, rgba(233,166,76,0.20), transparent 70%), linear-gradient(180deg, rgba(12,10,8,0) 55%, rgba(12,10,8,0.95) 100%)",
        }}
      />

      {dish && dish.image ? (
        <motion.div
          style={reduce ? undefined : { y: plateY, scale: plateScale }}
          className="absolute right-[-24vw] top-[8svh] h-[104vw] w-[104vw] max-h-[820px] max-w-[820px] md:right-[3vw] md:top-[11vh] md:h-[min(74vh,54vw)] md:w-[min(74vh,54vw)]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 1.2 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.8, ease: EASE }}
            className="relative h-full w-full"
          >
            <div
              aria-hidden
              className="ix-spin absolute -inset-[4%] rounded-full border border-dashed border-[var(--ix-line)]"
            />
            <div className="relative h-full w-full overflow-hidden rounded-full shadow-[0_40px_120px_-20px_rgba(0,0,0,0.85)]">
              <Image
                src={dish.image}
                alt={dish.imageAlt ?? dish.name}
                fill
                priority
                sizes="(min-width: 768px) 54vw, 104vw"
                className="object-cover"
              />
            </div>
          </motion.div>
        </motion.div>
      ) : null}

      <motion.div
        style={reduce ? undefined : { y: titleY, opacity: fade }}
        className="absolute bottom-[13svh] left-5 right-5 z-10 md:bottom-[12vh] md:left-12 md:right-auto"
      >
        {dish ? (
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
            className="mb-4 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--ix-accent)]"
          >
            Em destaque · {dish.name} · {formatBRL(dish.price)}
          </motion.p>
        ) : null}

        <h1
          className="ix-display italic leading-[0.86] drop-shadow-[0_2px_30px_rgba(0,0,0,0.55)]"
          style={{ fontSize: `min(${vw}vw, 12rem)` }}
        >
          {lines.map((line, i) => (
            <RevealLine key={`${line}-${i}`} text={line} delay={0.25 + i * 0.12} />
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 0.8 }}
          className="mt-5 max-w-[30ch] text-base leading-snug text-[var(--ix-fg)]/85 md:text-lg"
        >
          {restaurant.subtitle}
        </motion.p>

        <motion.button
          type="button"
          onClick={onExplore}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 1 }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          className="mt-7 inline-flex h-14 items-center gap-3 rounded-full border border-[var(--ix-fg)]/30 bg-[var(--ix-fg)]/5 px-7 text-[15px] font-semibold backdrop-blur-sm"
        >
          Explorar o cardápio
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M12 5v14" />
            <path d="m19 12-7 7-7-7" />
          </svg>
        </motion.button>
      </motion.div>

      <div
        aria-hidden
        className="absolute bottom-6 right-6 z-10 hidden flex-col items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-[var(--ix-muted)] md:flex md:right-12"
      >
        Role
        <span className="ix-drip block h-14 w-px bg-[var(--ix-accent)]" />
      </div>
    </section>
  );
}
