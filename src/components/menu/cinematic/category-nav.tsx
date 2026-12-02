"use client";

import Image from "next/image";
import type { Dish } from "@/lib/menu-types";
import { motion } from "motion/react";

type Props = {
  categories: string[];
  dishes: Dish[];
  active: string;
  onChange: (category: string) => void;
};

export function CategoryNav({ categories, active, onChange, dishes }: Props) {
  return (
    <nav aria-label="Categorias do cardápio" className="menu-categories ix-noscroll">
      {categories.map((category, index) => {
        const image = index ? dishes.find((dish) => dish.category === category && dish.image)?.image : undefined;
        return (
        <button key={category} type="button" onClick={() => onChange(category)} aria-pressed={category === active}>
          {category === active && (
            <motion.span layoutId="ix-cat-pill" className="menu-category-active" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
          )}
          <span className="menu-category-copy">
            {image && <Image src={image} alt="" width={38} height={38} unoptimized={image.startsWith("/api/inova/photo/")} />}
            {category}
          </span>
        </button>
        );
      })}
    </nav>
  );
}
