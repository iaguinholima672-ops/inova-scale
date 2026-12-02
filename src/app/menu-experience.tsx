"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import type { BagApi } from "@/lib/bag-types";
import { formatBRL } from "@/lib/menu-types";
import type { Dish, MenuRestaurant } from "@/lib/menu-types";

type MenuExperienceProps = {
  restaurant: MenuRestaurant;
  categories: string[];
  dishes: Dish[];
  bag: BagApi;
  onAddToBag: (dish: Dish) => void;
  children: ReactNode;
};

export function MenuExperience({
  restaurant,
  categories,
  dishes,
  bag,
  onAddToBag,
  children,
}: MenuExperienceProps) {
  const [activeCategory, setActiveCategory] = useState("Todos");
  const visibleDishes =
    activeCategory === "Todos"
      ? dishes
      : dishes.filter((dish) => dish.category === activeCategory);

  return (
    <main className="restaurant-page">
      <header className="restaurant-header">
        <a
          className="restaurant-brand"
          href="#"
          aria-label={`${restaurant.name}, início`}
        >
          <span className="brand-symbol" aria-hidden="true">
            L
          </span>
          <span className="brand-name">
            {restaurant.name}
            <span>{restaurant.subtitle}</span>
          </span>
        </a>
        <div className="header-details">
          <span>{restaurant.location}</span>
          <span className="header-divider" />
          <span>{restaurant.hours}</span>
        </div>
        {children}
      </header>

      <section className="restaurant-hero">
        <Image
          className="hero-photo"
          src="/menu/osteria-interior.jpg"
          alt={`Interior acolhedor do restaurante ${restaurant.name}`}
          fill
          priority
          sizes="100vw"
        />
        <div className="hero-shade" />
        <div className="hero-content">
          <p className="hero-kicker">
            <span /> CUCINA ITALIANA · FEITA COM TEMPO
          </p>
          <h1>
            A mesa
            <br />
            está <em>posta.</em>
          </h1>
          <p className="hero-intro">
            Sabores de origem, encontros sem pressa e receitas que merecem ser
            compartilhadas.
          </p>
          <a className="hero-link" href="#cardapio">
            Explore nosso cardápio <span aria-hidden="true">↓</span>
          </a>
        </div>
        <div className="hero-caption">
          <span>01 — UMA CASA, MUITAS HISTÓRIAS</span>
          <span>ABERTO HOJE ATÉ 23H</span>
        </div>
        <span className="hero-stamp" aria-hidden="true">
          <span>FATTO</span>
          <strong>
            con
            <br />
            amore
          </strong>
          <span>DAL 2018</span>
        </span>
      </section>

      <section className="menu-section" id="cardapio">
        <div className="menu-intro">
          <div>
            <p className="section-kicker">DA NOSSA COZINHA PARA A SUA MESA</p>
            <h2>O cardápio</h2>
          </div>
          <p className="menu-intro-copy">
            Ingredientes da estação, produtores locais e um pouco da Itália em
            cada detalhe.
          </p>
        </div>

        <div className="menu-layout">
          <div className="menu-main">
            <nav className="category-nav" aria-label="Categorias do cardápio">
              {categories.map((category) => (
                <button
                  className={`category-button${activeCategory === category ? " is-active" : ""}`}
                  key={category}
                  type="button"
                  aria-pressed={activeCategory === category}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                  {category === "Todos" && (
                    <span className="category-count">{dishes.length}</span>
                  )}
                </button>
              ))}
            </nav>

            <div className="menu-grid" aria-live="polite">
              {visibleDishes.map((dish, index) => {
                const quantity =
                  bag.lines.find((line) => line.dish.id === dish.id)?.quantity ??
                  0;
                return (
                  <article
                    className="dish-card"
                    key={dish.id}
                    style={{ animationDelay: `${index * 55}ms` }}
                  >
                    <div className="dish-image-wrap">
                      <Image
                        className="dish-image"
                        src={dish.image}
                        alt={dish.imageAlt ?? dish.name}
                        fill
                        sizes="(max-width: 720px) 100vw, (max-width: 1080px) 50vw, 360px"
                      />
                      {dish.badge && (
                        <span className="dish-badge">{dish.badge}</span>
                      )}
                      <span className="dish-image-index">
                        {String(dishes.indexOf(dish) + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="dish-details">
                      <div className="dish-title-row">
                        <h3>{dish.name}</h3>
                        <span className="dish-price">
                          {formatBRL(dish.price)}
                        </span>
                      </div>
                      <p>{dish.description}</p>
                      <div className="dish-footer">
                        <span className="dish-category">{dish.category}</span>
                        {quantity === 0 ? (
                          <button
                            className="add-button"
                            type="button"
                            onClick={() => onAddToBag(dish)}
                            aria-label={`Adicionar ${dish.name} à sacola`}
                          >
                            <span aria-hidden="true">+</span> ADICIONAR
                          </button>
                        ) : (
                          <div
                            className="quantity-control"
                            aria-label={`${quantity} unidades de ${dish.name}`}
                          >
                            <button
                              type="button"
                              onClick={() => bag.decrement(dish.id)}
                              aria-label={`Remover uma unidade de ${dish.name}`}
                            >
                              −
                            </button>
                            <span>{quantity}</span>
                            <button
                              type="button"
                              onClick={() => bag.increment(dish.id)}
                              aria-label={`Adicionar uma unidade de ${dish.name}`}
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <aside className="order-card" aria-label="Resumo da sacola">
            <div className="order-heading">
              <div>
                <span className="order-overline">SEU PEDIDO</span>
                <h3>A sacola</h3>
              </div>
              <span className="order-item-count">{bag.count} itens</span>
            </div>
            <div className="order-items">
              {bag.lines.length === 0 ? (
                <p className="empty-cart">
                  Sua próxima história começa por aqui.
                </p>
              ) : (
                bag.lines.map(({ dish, quantity }) => (
                  <div className="order-item" key={dish.id}>
                    <div className="order-item-copy">
                      <strong>{dish.name}</strong>
                      <span>{formatBRL(dish.price)} · un.</span>
                    </div>
                    <div className="order-quantity">
                      <button
                        type="button"
                        onClick={() => bag.decrement(dish.id)}
                        aria-label={`Remover uma unidade de ${dish.name}`}
                      >
                        −
                      </button>
                      <span>{quantity}</span>
                      <button
                        type="button"
                        onClick={() => bag.increment(dish.id)}
                        aria-label={`Adicionar uma unidade de ${dish.name}`}
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="subtotal-row">
              <span>Subtotal demonstrativo</span>
              <strong>{formatBRL(bag.subtotal)}</strong>
            </div>
            <p className="order-note">
              Valores ilustrativos. A experiência não realiza cobranças.
            </p>
            <p className="order-footnote">
              <span aria-hidden="true">✦</span> Preparado com calma, servido
              com carinho.
            </p>
          </aside>
        </div>
      </section>

      <footer className="restaurant-footer">
        <a className="restaurant-brand footer-restaurant-brand" href="#">
          <span className="brand-symbol" aria-hidden="true">
            L
          </span>
          <span className="brand-name">
            {restaurant.name}
            <span>{restaurant.subtitle}</span>
          </span>
        </a>
        <span>RUA DOS PINHEIROS, 428 · SÃO PAULO</span>
        <span>FEITO À MESA, SEM PRESSA.</span>
      </footer>
    </main>
  );
}
