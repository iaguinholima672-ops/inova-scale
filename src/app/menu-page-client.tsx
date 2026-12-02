"use client";

import { useCallback, useMemo, useState } from "react";
import { CinematicExperience } from "@/components/menu/cinematic/cinematic-experience";
import { BagDrawer } from "@/components/menu/bag-drawer";
import { BagFab } from "@/components/menu/bag-fab";
import { adaptDishes, deriveCategories } from "@/lib/menu-adapter";
import type { BagApi } from "@/lib/bag-types";
import type { Dish, MenuRestaurant, RawDish } from "@/lib/menu-types";

type Props = {
  restaurant: MenuRestaurant;
  rawDishes: RawDish[];
  bag: BagApi;
  onCheckout?: () => void;
  checkoutLabel?: string;
};

export function MenuPageClient({
  restaurant,
  rawDishes,
  bag,
  onCheckout,
  checkoutLabel,
}: Props) {
  const [open, setOpen] = useState(false);
  const dishes = useMemo(() => adaptDishes(rawDishes), [rawDishes]);
  const categories = useMemo(() => deriveCategories(dishes), [dishes]);

  const handleAdd = useCallback(
    (dish: Dish) => bag.add(dish),
    [bag],
  );
  const close = useCallback(() => setOpen(false), []);
  const openBag = useCallback(() => setOpen(true), []);

  return (
    <CinematicExperience
      restaurant={restaurant}
      categories={categories}
      dishes={dishes}
      bag={bag}
      onAddToBag={handleAdd}
    >
      <BagFab
        count={bag.count}
        subtotal={bag.subtotal}
        onOpen={openBag}
        hidden={open}
      />
      <BagDrawer
        open={open}
        onClose={close}
        bag={bag}
        onCheckout={onCheckout}
        checkoutLabel={checkoutLabel}
      />
    </CinematicExperience>
  );
}
