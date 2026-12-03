import type { Metadata } from "next";
import Link from "next/link";
import MenuBagAdapter from "@/components/menu/menu-bag-adapter";
import type { Dish, Restaurant } from "@/lib/menu-types";

const restaurant: Restaurant = {
  name: "LUME",
  subtitle: "OSTERIA CONTEMPORÂNEA",
  location: "PINHEIROS · SÃO PAULO",
  hours: "TER — DOM · 19H ÀS 23H",
};

export const metadata: Metadata = { title: `${restaurant.name} | Cardápio digital`, robots: {index:false,follow:false} };

const dishes: Dish[] = [
  {
    id: "insalata",
    name: "Insalata dell’orto",
    description: "Tomates maduros, folhas da estação, stracciatella e pesto.",
    category: "Antipasti",
    price: 42,
    image: "/menu/burrata.jpg",
    badge: "Fresca",
  },
  {
    id: "pizza",
    name: "Pizza della casa",
    description: "Massa de longa fermentação, pomodoro, mozzarella e manjericão.",
    category: "Da casa",
    price: 68,
    image: "/menu/pizza-burrata.jpg",
    badge: "Favorito",
  },
  {
    id: "tagliatelle",
    name: "Tagliatelle al ragù",
    description: "Massa fresca feita à mão, ragù lento e parmesão 24 meses.",
    category: "Massas",
    price: 74,
    image: "/menu/pasta-al-ragu.jpg",
    badge: "Da casa",
  },
  {
    id: "farfalle",
    name: "Farfalle al pesto",
    description: "Pesto de manjericão, tomates doces e lascas de grana padano.",
    category: "Massas",
    price: 64,
    image: "/menu/tagliatelle.jpg",
  },
  {
    id: "grigliata",
    name: "Grigliata toscana",
    description: "Cortes na brasa, legumes tostados e molho da casa.",
    category: "Da casa",
    price: 86,
    image: "/menu/filetto.jpg",
    badge: "Na brasa",
  },
  {
    id: "pizza-bianca",
    name: "Pizza bianca al forno",
    description: "Mozzarella cremosa, tomate assado, azeite e ervas frescas.",
    category: "Da casa",
    price: 62,
    image: "/menu/focaccia.jpg",
  },
  {
    id: "tiramisu",
    name: "Tiramisù della casa",
    description: "Creme de mascarpone, café espresso e cacau intenso.",
    category: "Sobremesas",
    price: 32,
    image: "/menu/tiramisu.jpg",
    badge: "Feito aqui",
  },
  {
    id: "torta",
    name: "Torta al cioccolato",
    description: "Chocolate amargo, creme aveludado e um toque de flor de sal.",
    category: "Sobremesas",
    price: 29,
    image: "/menu/torta.jpg",
  },
];

export default function Home() {
  return (
    <>
      <MenuBagAdapter restaurant={restaurant} dishes={dishes.map((dish) => ({ ...dish, modelUrl: `/api/demo/model/${dish.id}`, modelIllustrative: true }))} />
      <footer className="bg-[#181411] px-5 pb-24 pt-5 text-center text-[#ffad66]">
        <Link href="/entrar" className="underline underline-offset-4">Acessar gestão INOVA SCALE</Link>
      </footer>
    </>
  );
}
