import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Console } from "@/components/inova/console";
import { requireAdmin } from "@/lib/inova/supabase";
import { readFilters, single, storeNamePattern, storesHref, type SearchParams } from "./stores";
import { Notice, PlatformFallback, StatusBadge } from "./ui";
import styles from "./platform.module.css";

const pageSize = 20;
const number = Intl.NumberFormat("pt-BR");

async function Admin({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await connection();
  const db = await requireAdmin();
  const params = await searchParams;
  const { term, status, page } = readFilters(params);
  const from = (page - 1) * pageSize;
  const pattern = storeNamePattern(term);
  let list = db.from("inova_stores").select("id,name,slug,location,active", { count: "exact" });
  if (pattern) list = list.ilike("name", pattern);
  if (status) list = list.eq("active", status === "ativas");
  const [stores, active, inactive] = await Promise.all([
    list.order("name").order("id").range(from, from + pageSize - 1),
    db.from("inova_stores").select("id", { count: "exact", head: true }).eq("active", true),
    db.from("inova_stores").select("id", { count: "exact", head: true }).eq("active", false),
  ]);
  const count = stores.count ?? 0;
  const total = active.count === null || inactive.count === null ? null : active.count + inactive.count;
  const filtered = Boolean(term || status);
  const metrics = [
    ["Total de estabelecimentos", total],
    ["Cardápios ativos", active.count],
    ["Cardápios inativos", inactive.count],
  ] as const;

  return (
    <Console title="Administração INOVA SCALE" signedIn>
      <div className={styles.intro}>
        <p>Gerencie os estabelecimentos, os links públicos e os acessos à gestão.</p>
        <Link className={styles.primaryLink} href="/inova/lojas/nova">Novo estabelecimento</Link>
      </div>
      <Notice code={single(params.aviso)} />
      <dl className={styles.metrics} aria-label="Visão geral da plataforma">
        {metrics.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value === null ? "Indisponível" : number.format(value)}</dd>
          </div>
        ))}
      </dl>
      <section aria-labelledby="estabelecimentos">
        <h2 id="estabelecimentos">Estabelecimentos</h2>
        <form key={JSON.stringify([term, status])} action="/inova" method="get" className={styles.filters} role="search" aria-label="Filtrar estabelecimentos">
          <label>Buscar por nome<input type="search" name="busca" defaultValue={term} maxLength={100} placeholder="Ex.: Restaurante Lume" /></label>
          <label>Status do cardápio
            <select name="status" defaultValue={status ?? ""}>
              <option value="">Todos</option>
              <option value="ativas">Ativos</option>
              <option value="inativas">Inativos</option>
            </select>
          </label>
          <button type="submit">Filtrar</button>
          {filtered && <Link href="/inova">Limpar filtros</Link>}
        </form>
        {stores.error ? <p role="alert">Não foi possível carregar esta página de estabelecimentos.</p> : (
          <>
            {stores.data.length === 0 && <p>{filtered ? "Nenhum estabelecimento encontrado com esses filtros." : "Ainda não há estabelecimentos nesta página."}</p>}
            {stores.data.length > 0 && <p className={styles.results}>Exibindo {number.format(from + 1)} a {number.format(from + stores.data.length)} de {number.format(count)}.</p>}
            <ul className={styles.stores}>
              {stores.data.map((store) => (
                <li className={styles.store} key={store.id}>
                  <div>
                    <h3><Link href={`/inova/lojas/${store.id}`}>{store.name}</Link></h3>
                    <p>/{store.slug}{store.location ? ` · ${store.location}` : ""}</p>
                  </div>
                  <StatusBadge active={store.active} />
                  <Link href={`/inova/lojas/${store.id}`} aria-label={`Administrar ${store.name}`}>Administrar</Link>
                </li>
              ))}
            </ul>
          </>
        )}
        {(page > 1 || from + pageSize < count) && (
          <nav className={styles.pagination} aria-label="Paginação de estabelecimentos">
            {page > 1 && <Link href={storesHref(term, status, page - 1)}>Página anterior</Link>}
            <span>Página {number.format(page)}</span>
            {from + pageSize < count && <Link href={storesHref(term, status, page + 1)}>Próxima página</Link>}
          </nav>
        )}
      </section>
    </Console>
  );
}

export default function Page(props: { searchParams: Promise<SearchParams> }) {
  return <Suspense fallback={<PlatformFallback />}><Admin {...props} /></Suspense>;
}
