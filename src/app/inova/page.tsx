import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/inova/supabase";
import { AdminLayout } from "./admin-layout";
import styles from "./admin.module.css";
import { StoreForm } from "./store-form";

type SearchParams = { aviso?: string; busca?: string; status?: string; pagina?: string };

const pageSize = 12;
const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short", timeStyle: "short", timeZone: "America/Fortaleza",
});
const activityLabels: Record<string, string> = {
  store_created: "Loja cadastrada",
  store_updated: "Dados da loja alterados",
  store_published: "Cardápio publicado",
  store_unpublished: "Cardápio retirado do ar",
  access_granted: "Acesso concedido",
  access_revoked: "Acesso revogado",
};

function listLink(search: string, status: string, page: number) {
  const params = new URLSearchParams();
  if (search) params.set("busca", search);
  if (status) params.set("status", status);
  if (page > 1) params.set("pagina", String(page));
  return `/inova${params.size ? `?${params}` : ""}#lojas`;
}

async function Admin({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await connection();
  const db = await requireAdmin();
  const params = await searchParams;
  const search = typeof params.busca === "string" ? params.busca.trim().slice(0, 100) : "";
  const status = params.status === "publicado" || params.status === "rascunho" ? params.status : "";
  const requestedPage = Number(params.pagina);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 && requestedPage <= 10000 ? requestedPage : 1;
  let stores = db.from("inova_stores").select("id,name,slug,location,active", { count: "exact" });
  if (search) stores = stores.ilike("name", `%${search.replace(/[\\%_]/g, "\\$&")}%`);
  if (status) stores = stores.eq("active", status === "publicado");

  const [list, total, published, openOrders, audit] = await Promise.all([
    stores.order("name").order("id").range((page - 1) * pageSize, page * pageSize - 1),
    db.from("inova_stores").select("id", { head: true, count: "exact" }),
    db.from("inova_stores").select("id", { head: true, count: "exact" }).eq("active", true),
    db.from("inova_orders").select("id", { head: true, count: "exact" }).in("status", ["recebido", "preparando"]),
    db.from("inova_admin_audit").select("id,store_id,store_name,event,created_at").order("id", { ascending: false }).limit(12),
  ]);
  const lastPage = Math.max(1, Math.ceil((list.count ?? 0) / pageSize));

  return (
    <AdminLayout title="Administração da plataforma">
      <div className={styles.lead}>
        <p>Gerencie as lojas e os acessos do INOVA SCALE.</p>
        <a href="#nova-loja" className={styles.primary}>Cadastrar loja</a>
      </div>
      {typeof params.aviso === "string" && <p role="status" className={styles.notice}>{params.aviso}</p>}
      <dl className={styles.metrics} aria-label="Indicadores da plataforma">
        {[
          ["Estabelecimentos", total.count],
          ["Cardápios no ar", published.count],
          ["Pedidos em aberto", openOrders.count],
        ].map(([label, value]) => (
          <div key={label} className={styles.metric}>
            <dt>{label}</dt>
            <dd>{typeof value === "number" ? value.toLocaleString("pt-BR") : "Indisponível"}</dd>
          </div>
        ))}
      </dl>

      <section id="lojas" className={styles.section} aria-labelledby="lojas-titulo">
        <div className={styles.sectionHead}>
          <h2 id="lojas-titulo">Estabelecimentos</h2>
          {!list.error && <span className={styles.muted}>{list.count ?? 0} no resultado</span>}
        </div>
        <form method="get" action="/inova#lojas" role="search" className={styles.filters}>
          <label>Buscar por nome<input type="search" name="busca" maxLength={100} defaultValue={search} placeholder="Nome da loja" /></label>
          <label>Publicação<select name="status" defaultValue={status}>
            <option value="">Todos</option>
            <option value="publicado">No ar</option>
            <option value="rascunho">Fora do ar</option>
          </select></label>
          <button type="submit" className={styles.secondary}>Filtrar</button>
        </form>
        {list.error && <p role="alert" className={styles.notice}>Não foi possível consultar os estabelecimentos.</p>}
        {!list.error && !list.data?.length && (
          <p className={styles.empty}>{search || status ? "Nenhuma loja corresponde ao filtro." : "Nenhum estabelecimento nesta página."}</p>
        )}
        {list.data && list.data.length > 0 && (
          <ul className={styles.storeList}>
            {list.data.map((store) => (
              <li key={store.id}>
                <div className={styles.storeName}>
                  <span aria-hidden="true">{store.name.slice(0, 1).toLocaleUpperCase("pt-BR")}</span>
                  <div>
                    <h3><Link href={`/inova/lojas/${store.id}`}>{store.name}</Link></h3>
                    <p>{store.location || `/cardapio/${store.slug}`}</p>
                  </div>
                </div>
                <span className={styles.status} data-active={store.active}>{store.active ? "No ar" : "Fora do ar"}</span>
                <Link href={`/inova/lojas/${store.id}`} className={styles.rowLink} aria-label={`Gerenciar ${store.name}`}>Gerenciar <span aria-hidden="true">→</span></Link>
              </li>
            ))}
          </ul>
        )}
        {(!list.error && lastPage > 1 || page > 1) && (
          <nav className={styles.pagination} aria-label="Páginas de estabelecimentos">
            {page > 1 && <Link href={listLink(search, status, page - 1)}>Anterior</Link>}
            <span>Página {page}</span>
            {!list.error && page < lastPage && <Link href={listLink(search, status, page + 1)}>Próxima</Link>}
          </nav>
        )}
      </section>

      <section id="nova-loja" className={styles.section} aria-labelledby="nova-loja-titulo">
        <h2 id="nova-loja-titulo">Nova loja</h2>
        <p className={styles.muted}>O cardápio fica fora do ar até ser publicado.</p>
        <StoreForm />
      </section>

      <section id="auditoria" className={styles.section} aria-labelledby="auditoria-titulo">
        <h2 id="auditoria-titulo">Atividade administrativa</h2>
        {audit.error && <p role="alert" className={styles.notice}>Histórico indisponível. Verifique se a migração de administração foi aplicada.</p>}
        {audit.data?.length === 0 && <p className={styles.empty}>Nenhuma alteração registrada ainda.</p>}
        {audit.data && audit.data.length > 0 && (
          <ul className={styles.activity}>
            {audit.data.map((item) => (
              <li key={item.id}>
                <div><strong>{activityLabels[item.event] ?? "Alteração administrativa"}</strong><p>{item.store_name}</p></div>
                <time dateTime={item.created_at}>{dateFormatter.format(new Date(item.created_at))}</time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminLayout>
  );
}

export default function Page(props: { searchParams: Promise<SearchParams> }) {
  return <Suspense fallback={<AdminLayout title="Carregando administração…" loading />}><Admin {...props} /></Suspense>;
}
