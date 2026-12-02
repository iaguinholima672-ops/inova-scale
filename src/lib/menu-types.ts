export type Dish = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image: string;
  imageAlt?: string;
  badge?: string;
};

export type RawDish = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image: string;
  imageAlt?: string;
  badge?: string;
};

export type Restaurant = {
  name: string;
  subtitle: string;
  location: string;
  hours: string;
};

export type MenuRestaurant = Restaurant;

export const formatBRL = (price: number) =>
  price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
