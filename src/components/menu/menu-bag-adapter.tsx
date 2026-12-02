"use client";

import { useCallback, useState } from "react";
import { useMenuBagAdapter } from "@/lib/use-menu-bag";
import type { Dish, Restaurant } from "@/lib/menu-types";
import { BagDrawer } from "./bag-drawer";
import { BagSummary } from "./bag-summary";
import { BagFab } from "./bag-fab";
import { CinematicExperience } from "./cinematic/cinematic-experience";

type Props = {
  restaurant: Restaurant;
  dishes: Dish[];
  storeSlug?: string;
};

export default function MenuBagAdapter({ restaurant, dishes, storeSlug }: Props) {
  const bag = useMenuBagAdapter(dishes, !storeSlug);
  const [open, setOpen] = useState(false);
  const openBag = () => setOpen(true);
  const close = useCallback(() => setOpen(false), []);

  return (
    <CinematicExperience
      restaurant={restaurant}
      dishes={dishes}
      onAddToBag={bag.add}
      bagSummary={<BagSummary bag={bag} onOpen={openBag} />}
      bagTrigger={<BagFab count={bag.count} subtotal={bag.subtotal} onOpen={openBag} hidden={open} />}
    >
      <BagDrawer
        open={open}
        onClose={close}
        bag={bag}
        restaurantName={restaurant.name}
        storeSlug={storeSlug}
      />
    </CinematicExperience>
  );
}
