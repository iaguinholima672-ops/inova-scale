"use client";

import { useMemo, useState } from "react";
import type { BagApi } from "./bag-types";
import type { Dish } from "./menu-types";

type Quantities = Record<string, number>;

const initialQuantities: Quantities = {
  tagliatelle: 1,
  tiramisu: 1,
};

export function useMenuBagAdapter(dishes: Dish[]): BagApi {
  const [quantities, setQuantities] = useState<Quantities>(initialQuantities);

  return useMemo(() => {
    const lines = dishes.flatMap((dish) => {
      const quantity = quantities[dish.id] ?? 0;
      return quantity > 0 ? [{ dish, quantity }] : [];
    });

    const count = lines.reduce((total, line) => total + line.quantity, 0);
    const subtotal = lines.reduce(
      (total, line) => total + line.dish.price * line.quantity,
      0,
    );

    function increment(dishId: string) {
      setQuantities((current) => ({
        ...current,
        [dishId]: (current[dishId] ?? 0) + 1,
      }));
    }

    function decrement(dishId: string) {
      setQuantities((current) => {
        const quantity = current[dishId] ?? 0;
        if (quantity <= 1) {
          const next = { ...current };
          delete next[dishId];
          return next;
        }
        return { ...current, [dishId]: quantity - 1 };
      });
    }

    function remove(dishId: string) {
      setQuantities((current) => {
        if (!(dishId in current)) return current;
        const next = { ...current };
        delete next[dishId];
        return next;
      });
    }

    return {
      lines,
      count,
      subtotal,
      add: (dish) => increment(dish.id),
      increment,
      decrement,
      remove,
      clear: () => setQuantities({}),
    };
  }, [dishes, quantities]);
}
