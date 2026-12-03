import type { Dish, Restaurant } from "@/lib/menu-types";

export const londonRestaurant: Restaurant = {
  name: "London Pub",
  subtitle: "FOOD’N BAR",
  logo: "/london/logo.jpg",
  location: "PETROLINA · PERNAMBUCO",
  hours: "",
};

type Entry = [id: string, name: string, price: number, ingredients?: string[], description?: string];
const food: Record<string, Entry[]> = {
  Burgers: [
    ["insano-burger", "Insano Burger", 44, ["Pão australiano", "burger bovino", "maionese da casa", "bacon flocado", "tiras de bacon", "tomate"]],
    ["beef-n-ribs", "Beef’n Ribs", 46, ["Burger bovino", "costela suína desfiada", "queijo mussarela", "molho BBQ"]],
    ["blue-cheese", "Blue Cheese Burger", 40, ["Burger bovino", "molho blue cheese", "cebola caramelizada"]],
    ["brazilian-burger", "Brazilian Burger", 40, ["Burger bovino", "queijo coalho chapeado", "maionese verde", "ovo", "alface", "tomate"]],
    ["rodeio-burger", "Rodeio Burger", 42, ["Burger bovino", "cheddar", "cebola caramelizada", "bacon flocado", "onion rings"]],
    ["wet-burger", "Wet Burger", 40, ["Burger bovino", "molho de tomate caseiro", "mussarela", "molho de queijo", "alface", "cebola caramelizada"]],
    ["triple-cheese", "Triple Cheese Burger", 42, ["Burger bovino", "mussarela", "parmesão", "creme de gorgonzola", "bacon caramelizado"]],
    ["moo-burger", "Moo Burger", 42, ["Pão australiano", "cupim desfiado", "bacon caramelizado", "molho de queijos", "onion rings"]],
    ["billabong", "Billabong Burger", 32, ["Pão australiano", "carne", "cheddar"]],
  ],
  "Finger food": [
    ["batata-cheddar-bacon", "Batata cheddar e bacon", 36, ["Batata", "cheddar", "bacon"]],
    ["batata-tradicional", "Batata frita tradicional", 25],
    ["panelinha-file", "Panelinha de filé", 54],
    ["mini-burger", "Mini Burger", 38, undefined, "4 unidades"],
    ["pasteis-buckingham", "Pastéis de Buckingham (4 un.)", 24, undefined, "4 unidades"],
    ["camaroes-empanados", "Camarões empanados (6 un.)", 38, undefined, "6 unidades"],
    ["croquete-cupim", "Croquete de cupim (4 un.)", 38, undefined, "4 unidades"],
    ["onion-rings", "Onion rings", 36],
  ],
  "Para compartilhar": [
    ["costelinha-suina", "Costelinha suína", 92, ["Costela suína temperada ao padrão da casa", "molho barbecue", "batata frita ou macaxeira"], "Serve 2 a 3 pessoas."],
    ["muchacho", "Muchacho sertanejo", 98, ["Ancho argentino", "queijo coalho chapeado", "batatas fritas"], "Serve 2 a 3 pessoas."],
    ["cupim-grill", "Cupim Grill fatiado", 92, ["Cupim grill fatiado", "chimichurri ao creme de parmesão", "batatas fritas"], "Serve 2 a 3 pessoas."],
  ],
  Drinks: [
    ["red-queen", "Red Queen", 36, ["Gin", "suco de abacaxi", "limão siciliano", "chá de morango", "soda", "espuma de maracujá com gengibre"]],
    ["gin-tonica", "Gin Tônica Classic", 32, ["Gin", "especiarias"]],
    ["moscou-mule", "Moscou Mule", 32, ["Vodka", "limão", "água saborizada de gengibre", "espuma de gengibre"]],
    ["empress", "Empress", 32, ["Vodka", "xarope de amêndoas", "limão siciliano", "maracujá"]],
    ["skull-coffee", "Skull Coffee", 34, ["Whisky irlandês", "café expresso", "licor de café", "xarope de avelã", "limão", "espuma de gengibre"]],
    ["margarita", "Margarita", 36, ["Tequila", "suco de limão-taiti", "licor de laranja"]],
    ["negroni-ginger", "Negroni Ginger", 32, ["Gin Botanics Lemon", "Campari", "vermute Rosso"]],
    ["tower-bridge", "Tower Bridge", 32, ["Bourbon", "limão siciliano", "vinho", "espuma de gengibre"]],
    ["sex-on-the-beach", "Sex on the Beach", 32, ["Vodka", "licor de pêssego", "suco de laranja", "xarope grenadine"]],
    ["blue-moon", "Blue Moon", 32, ["Curaçau blue", "vodka", "suco de limão", "soda"]],
    ["cosmopolitan", "Cosmopolitan", 32, ["Vodka", "xarope grenadine", "suco de limão", "licor de laranja"]],
    ["aperol-spritz", "Aperol Spritz", 32, ["Aperol", "espumante", "rodela de laranja"]],
    ["kir-royal", "Kir Royal", 32, ["Espumante", "creme de Cassis"]],
  ],
  Caipifrutas: [
    ["caipifruta-absolut", "Caipifruta Absolut", 30, undefined, "Opções: morango, limão, maracujá, kiwi, frutas vermelhas e outros."],
    ["caipifruta-smirnoff", "Caipifruta Smirnoff", 24, undefined, "Opções: morango, limão, maracujá, kiwi, frutas vermelhas e outros."],
    ["caipirinha-cachaca", "Caipirinha Cachaça", 20, undefined, "Opções: morango, limão, maracujá, kiwi, frutas vermelhas e outros."],
  ],
  Cervejas: [
    ["beer-cozumel", "Beer Cozumel", 16.90, ["Cerveja", "limão", "sal"]],
    ["beer-mule", "Beer Mule", 16.90, ["Jack Daniel’s", "gengibre", "limão"]],
    ["heineken", "Heineken", 12.90],
    ["heineken-zero", "Heineken Zero", 12.90],
    ["budweiser", "Budweiser", 11.90],
    ["spaten", "Spaten", 11.90],
  ],
  "Sem álcool": [
    ["red-bull", "Red Bull", 18],
    ["limonada", "Limonada (jarra)", 18],
    ["suco-laranja", "Suco de laranja (jarra)", 22],
    ["agua", "Água com ou sem gás", 6],
    ["refrigerante", "Refrigerante", 7],
    ["soda-italiana", "Soda italiana", 22],
  ],
};

const illustrated = new Set([
  "batata-cheddar-bacon", "batata-tradicional", "beef-n-ribs", "billabong",
  "blue-cheese", "brazilian-burger", "camaroes-empanados", "costelinha-suina",
  "croquete-cupim", "cupim-grill", "insano-burger", "mini-burger",
  "moo-burger", "muchacho", "onion-rings", "panelinha-file",
  "pasteis-buckingham", "rodeio-burger", "triple-cheese", "wet-burger",
]);
export const londonDishes: Dish[] = Object.entries(food).flatMap(([category, entries]) =>
  entries.map(([id, name, price, ingredients, description]) => ({
    id, name, price, ingredients, category,
    image: illustrated.has(id) ? `/london/${id}-front.jpg` : "",
    imageAlt: illustrated.has(id) ? `Imagem ilustrativa de ${name}` : undefined,
    badge: id === "insano-burger" ? "Favorito" : undefined,
    description: description ?? "",
    photoIllustrative: illustrated.has(id),
  })),
);
