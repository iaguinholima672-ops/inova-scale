import type { Metadata } from "next";
import Link from "next/link";
import MenuBagAdapter from "@/components/menu/menu-bag-adapter";
import { londonDishes, londonRestaurant } from "@/lib/demo/london-menu";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "London Pub Food’n Bar | Cardápio de demonstração",
  description: "Cardápio ilustrativo do London Pub Food’n Bar em Petrolina, no INOVA SCALE.",
};

export default function Home() {
  return (
    <>
      <MenuBagAdapter restaurant={londonRestaurant} dishes={londonDishes} />
      <footer className="bg-[#181411] px-5 pb-24 pt-8 text-center text-[#ffdfbd]">
        <section aria-labelledby="sob-consulta" className="mx-auto max-w-xl space-y-2">
          <h2 id="sob-consulta" className="text-lg font-bold">Sob consulta</h2>
          <p><strong>Sobremesas:</strong> consulte opções e preços.</p>
          <p><strong>Vinhos e whiskys:</strong> consulte rótulos e preços.</p>
          <p className="mt-6 text-sm">Cardápio de demonstração do INOVA SCALE. Não recebe pedidos reais. Imagens geradas são ilustrativas.</p>
        </section>
        <Link href="/entrar" className="mt-4 inline-block text-[#ffad66] underline underline-offset-4">Acessar gestão INOVA SCALE</Link>
      </footer>
    </>
  );
}
