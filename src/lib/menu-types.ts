export type Dish = {
  id: string;
  name: string;
  description: string;
  ingredients?: string[];
  category: string;
  price: number;
  image: string;
  imageAlt?: string;
  photoIllustrative?: boolean;
  modelUrl?: string;
  modelIllustrative?: boolean;
  badge?: string;
};

export type Restaurant = {
  name: string;
  subtitle: string;
  logo?: string;
  location: string;
  hours: string;
};

export const formatBRL = (price: number) =>
  price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
