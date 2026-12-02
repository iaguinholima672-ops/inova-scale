"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";

type Props = {
  categories: string[];
  active: string;
  onChange: (category: string) => void;
};

export function CategoryNav({ categories, active, onChange }: Props) {
  const refs = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    refs.current.get(active)?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [active]);

  return (
    <nav
      aria-label="Categorias do cardápio"
      className="sticky top-0 z-30 border-b border-[var(--ix-line)] bg-[rgba(12,10,8,0.78)] pt-[env(safe-area-inset-top)] backdrop-blur-md"
    >
      <div className="ix-noscroll mx-auto flex max-w-[1400px] gap-2 overflow-x-auto px-4 py-3 md:px-10">
        {categories.map((category) => {
          const isActive = category === active;
          return (
            <button
              key={category}
              type="button"
              ref={(el) => {
                if (el) refs.current.set(category, el);
                else refs.current.delete(category);
              }}
              onClick={() => onChange(category)}
              aria-pressed={isActive}
              className={`relative h-11 shrink-0 rounded-full px-5 text-sm font-semibold transition-colors ${
                isActive
                  ? "text-[#1a1208]"
                  : "text-[var(--ix-muted)] hover:text-[var(--ix-fg)]"
              }`}
            >
              {isActive ? (
                <motion.span
                  layoutId="ix-cat-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-[var(--ix-accent)]"
                />
              ) : null}
              <span className="relative z-10">{category}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
