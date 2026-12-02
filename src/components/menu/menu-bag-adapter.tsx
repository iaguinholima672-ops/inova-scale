"use client";

import { useMemo } from "react";
import { MenuPageClient } from "@/app/menu-page-client";
import { adaptDishes } from "@/lib/menu-adapter";
import { useMenuBagAdapter } from "@/lib/use-menu-bag";
import type { RawDish, Restaurant } from "@/lib/menu-types";

type MenuBagAdapterProps = {
  restaurant: Restaurant;
  rawDishes: RawDish[];
};

export default function MenuBagAdapter({
  restaurant,
  rawDishes,
}: MenuBagAdapterProps) {
  const dishes = useMemo(() => adaptDishes(rawDishes), [rawDishes]);
  const bag = useMenuBagAdapter(dishes);

  return (
    <MenuPageClient
      restaurant={restaurant}
      rawDishes={rawDishes}
      bag={bag}
    />
  );
}
