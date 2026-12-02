import type { Dish } from "./menu-types";

export type BagLine = {
  dish: Dish;
  quantity: number;
};

export type BagApi = {
  lines: BagLine[];
  /** Total de unidades (soma das quantidades). */
  count: number;
  subtotal: number;
  add: (dish: Dish, quantity?: number) => void;
  increment: (dishId: string) => void;
  /** Se a quantidade chegar a 0, o item é removido. */
  decrement: (dishId: string) => void;
  remove: (dishId: string) => void;
  clear: () => void;
};
