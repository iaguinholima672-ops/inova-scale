"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { BagApi } from "@/lib/bag-types";
import type { Dish, Restaurant } from "@/lib/menu-types";
import { CategoryNav } from "./category-nav";
import { DishScene } from "./dish-scene";
import { body, display } from "./fonts";
import { HeroScene } from "./hero-scene";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const ALL = "Todos";

type Props = {
  restaurant: Restaurant;
  /** Aceito por compatibilidade com o MenuPageClient; as categorias são derivadas dos pratos. */
  categories?: unknown;
  dishes: Dish[];
  /** Aceito por compatibilidade; a sacola é controlada pelo MenuPageClient. */
  bag?: BagApi;
  onAddToBag: (dish: Dish) => void;
  /** Botão flutuante e gaveta da sacola. */
  children?: ReactNode;
};

export function CinematicExperience({
  restaurant,
  dishes,
  onAddToBag,
  children,
}: Props) {
  const [active, setActive] = useState<string>(ALL);
  const menuRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.documentElement.classList.add("ix-snap");
    return () => document.documentElement.classList.remove("ix-snap");
  }, []);

  const categories = useMemo(() => {
    const seen = new Set<string>();
    for (const dish of dishes) seen.add(dish.category);
    return [ALL, ...Array.from(seen)];
  }, [dishes]);

  const heroDish = useMemo(
    () => dishes.find((d) => d.badge === "Favorito" && d.image) ?? dishes.find((d) => d.image),
    [dishes],
  );

  const visible = useMemo(
    () => (active === ALL ? dishes : dishes.filter((d) => d.category === active)),
    [dishes, active],
  );

  function scrollToMenu() {
    const el = menuRef.current;
    if (!el) return;
    window.scrollTo({
      top: window.scrollY + el.getBoundingClientRect().top,
      behavior: "smooth",
    });
  }

  function handleCategory(category: string) {
    setActive(category);
    const el = menuRef.current;
    if (el && el.getBoundingClientRect().top < 0) scrollToMenu();
  }
  return (
    <div className={`${display.variable} ${body.variable} ix-root ix-page`}>
      <HeroScene restaurant={restaurant} dish={heroDish} onExplore={scrollToMenu} />

      <section id="cardapio" ref={menuRef} aria-label="Cardápio">
        <CategoryNav categories={categories} active={active} onChange={handleCategory} />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            {visible.length > 0 ? (
              visible.map((dish, i) => (
                <DishScene
                  key={dish.id}
                  dish={dish}
                  index={i}
                  total={visible.length}
                  onAdd={onAddToBag}
                />
              ))
            ) : (
              <p className="px-6 py-32 text-center text-[var(--ix-muted)]">
                Nenhum prato nesta categoria.
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </section>

      <footer className="flex justify-center px-6 pb-32 pt-16">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="h-12 rounded-full border border-[var(--ix-line)] px-6 text-sm font-semibold text-[var(--ix-muted)] transition-colors hover:text-[var(--ix-fg)]"
        >
          Voltar ao topo
        </button>
      </footer>

      {children}
    </div>
  );
}
