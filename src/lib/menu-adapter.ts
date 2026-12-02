import type { Dish, RawDish } from "./menu-types";

export function adaptDishes(rawDishes: RawDish[]): Dish[] {
  return rawDishes.map((rawDish) => ({
    id: rawDish.id,
    name: rawDish.name,
    description: rawDish.description,
    category: rawDish.category,
    price: rawDish.price,
    image: rawDish.image,
    imageAlt: rawDish.imageAlt ?? rawDish.name,
    ...(rawDish.badge ? { badge: rawDish.badge } : {}),
  }));
}

export function deriveCategories(dishes: Dish[]): string[] {
  const preferredOrder = ["Antipasti", "Massas", "Da casa", "Sobremesas"];
  const categories = new Set(dishes.map((dish) => dish.category));
  const knownCategories = preferredOrder.filter((category) =>
    categories.delete(category),
  );

  return ["Todos", ...knownCategories, ...categories];
}
