"use client";

import Image from "next/image";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import type { Dish, Restaurant } from "@/lib/menu-types";
import { CategoryNav } from "./category-nav";
import { DishDetails } from "./dish-details";
import { DishScene } from "./dish-scene";
import { body } from "./fonts";
import { HeroScene } from "./hero-scene";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const ALL = "Todos";

function normalizeSearch(value: string) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("pt-BR");
}

type Props = {
  restaurant: Restaurant;
  dishes: Dish[];
  onAddToBag: (dish: Dish, quantity: number) => void;
  /** Botão flutuante e gaveta da sacola. */
  bagTrigger: ReactNode;
  bagSummary: ReactNode;
  children?: ReactNode;
};

export function CinematicExperience({
  restaurant,
  dishes,
  onAddToBag,
  bagTrigger,
  bagSummary,
  children,
}: Props) {
  const [active, setActive] = useState<string>(ALL);
  const menuRef = useRef<HTMLElement>(null);

  const [query, setQuery] = useState("");
  const [showGrid, setShowGrid] = useState(false);
  const [selected, setSelected] = useState<Dish | null>(null);
  const reduceMotion = useReducedMotion();

  const categories = useMemo(() => {
    const seen = new Set<string>();
    for (const dish of dishes) seen.add(dish.category);
    return [ALL, ...Array.from(seen)];
  }, [dishes]);

  const heroDish = useMemo(
    () => dishes.find((d) => d.badge === "Favorito" && d.image) ?? dishes.find((d) => d.image),
    [dishes],
  );

  const visible = useMemo(() => {
    const search = normalizeSearch(query.trim());
    return dishes.filter((dish) =>
      (active === ALL || dish.category === active) &&
      normalizeSearch(`${dish.name} ${dish.description} ${dish.ingredients?.join(" ") ?? ""} ${dish.category}`).includes(search),
    );
  }, [dishes, active, query]);

  function scrollToMenu() {
    const el = menuRef.current;
    if (!el) return;
    window.scrollTo({
      top: window.scrollY + el.getBoundingClientRect().top,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className={`${body.variable} ix-root ix-page`} id="topo">
        <div className="menu-frame menu-shell">
          <aside className="menu-rail" aria-label="Restaurante">
            <a className="menu-brand" href="#topo">
              {restaurant.logo ? (
                <Image src={restaurant.logo} alt="" width={52} height={52} className="menu-brand-logo" />
              ) : (
                <span className="menu-brand-mark" aria-hidden="true">{restaurant.name.trim().slice(0, 1).toUpperCase()}</span>
              )}
              <span>{restaurant.name}</span>
            </a>
            <nav aria-label="Navegação do cardápio" className="menu-rail-nav">
              <a href="#cardapio">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                  <path d="M4 15h16M3 19h18M6 15a6 6 0 1 1 12 0M12 7V5" />
                </svg>
                Cardápio
              </a>
            </nav>
            {(restaurant.location || restaurant.hours) && (
              <div className="menu-rail-info">
                {restaurant.location && <p>{restaurant.location}</p>}
                {restaurant.hours && <p>{restaurant.hours}</p>}
              </div>
            )}
            <span className="menu-rail-brand">INOVA SCALE</span>
          </aside>
          <main className="menu-main">
            <header className="menu-header">
              <div>
                <p className="menu-kicker menu-heading-kicker">{restaurant.subtitle || restaurant.name}</p>
                <h1 className="ix-display menu-headline">
                  <span>O cardápio</span>
                  <em>da casa.</em>
                </h1>
              </div>
              <div className="menu-header-actions">
                <div className="menu-search">
                  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                    <circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 4 4" />
                  </svg>
                  <label htmlFor="menu-search" className="sr-only">Buscar no cardápio</label>
                  <input
                    id="menu-search" type="search" value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Buscar prato ou ingrediente"
                  />
                </div>
                {bagTrigger}
              </div>
            </header>
            <CategoryNav dishes={dishes} categories={categories} active={active} onChange={setActive} />
            {!query.trim() && <HeroScene dish={heroDish} onExplore={scrollToMenu} onDetails={setSelected} />}
            <section id="cardapio" ref={menuRef} aria-labelledby="menu-heading" className="menu-catalog">
              <div className="menu-section-bar">
                <h2 id="menu-heading" className="menu-section-title">{query.trim() ? "Resultados da busca" : active === ALL ? "Pratos da casa" : active}</h2>
                {!query.trim() && active === ALL && (
                  <button type="button" className="menu-toggle-grid" aria-pressed={showGrid} onClick={() => setShowGrid((value) => !value)}>
                    {showGrid ? "Ver em faixa" : "Ver todos"}
                  </button>
                )}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active}
                  className={`menu-dish-grid ${!showGrid && !query.trim() && active === ALL ? "menu-dish-rail ix-noscroll" : ""}`}
                  initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
                  transition={{ duration: reduceMotion ? 0 : 0.24, ease: EASE }}
                >
                  {visible.length > 0 ? (
                    visible.map((dish, i) => (
                      <DishScene
                        key={dish.id}
                        dish={dish}
                        index={i}
                        onDetails={setSelected}
                      />
                    ))
                  ) : (
                    <p role="status" className="menu-empty">
                      Nenhum prato encontrado.
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            </section>
          </main>
          {bagSummary}
        </div>

        <footer className="menu-footer menu-frame">
          <span>INOVA SCALE</span>
          <a href="#topo">Voltar ao topo ↑</a>
        </footer>

        {selected && (
          <DishDetails
            dish={selected}
            onClose={() => setSelected(null)}
            onAdd={onAddToBag}
          />
        )}
        {children}
      </div>
    </MotionConfig>
  );
}
