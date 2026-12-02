import Image from "next/image";
import type { BagApi } from "@/lib/bag-types";
import { formatBRL } from "@/lib/menu-types";
import { ArrowIcon } from "./arrow-icon";

export function BagSummary({ bag, onOpen }: { bag: BagApi; onOpen: () => void }) {
  return (
    <aside className="menu-bag-summary" aria-labelledby="menu-bag-title">
      <div className="menu-bag-heading">
        <h2 id="menu-bag-title">Sua sacola</h2>
        <span>{bag.count} {bag.count === 1 ? "item" : "itens"}</span>
      </div>
      {bag.lines.length ? (
        <ul className="menu-bag-lines">
          {bag.lines.map(({ dish, quantity }) => (
            <li key={dish.id}>
              {dish.image && (
                <Image src={dish.image} alt="" width={46} height={46}
                  unoptimized={dish.image.startsWith("/api/inova/photo/")} />
              )}
              <span><strong>{dish.name}</strong><small>{quantity} × {formatBRL(dish.price)}</small></span>
            </li>
          ))}
        </ul>
      ) : <p className="menu-bag-empty">Escolha um prato para começar.</p>}
      <div className="menu-bag-total"><span>Subtotal</span><strong>{formatBRL(bag.subtotal)}</strong></div>
      <button type="button" className="menu-primary menu-bag-open" onClick={onOpen}>
        Ver sacola <ArrowIcon />
      </button>
    </aside>
  );
}
