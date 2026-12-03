import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { uuid } from "@/lib/inova/forms";
import { requireAdmin } from "@/lib/inova/supabase";
import { assignOwner, revokeOwner, setStorePublication } from "../../actions";
import { AdminLayout } from "../../admin-layout";
import styles from "../../admin.module.css";
import { StoreForm } from "../../store-form";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ aviso?: string }> };
type Member = { user_id: string; email: string | null };

async function StoreAdmin({ params, searchParams }: Props) {
  await connection();
  const db = await requireAdmin();
  const [{ id }, { aviso }] = await Promise.all([params, searchParams]);
  if (!uuid.test(id)) notFound();

  const [selected, access] = await Promise.all([
    db.from("inova_stores").select("id,name,slug,subtitle,location,hours,active").eq("id", id).maybeSingle(),
    db.rpc("inova_store_access", { target: id }),
  ]);
  if (selected.error) {
    return <AdminLayout title="Estabelecimento" store><p role="alert" className={styles.notice}>Não foi possível carregar a loja.</p></AdminLayout>;
  }
  const store = selected.data;
  if (!store) notFound();
  const members = access.data as Member[] | null;

  return (
    <AdminLayout title={store.name} store>
      <div className={styles.lead}>
        <span className={styles.status} data-active={store.active}>{store.active ? "Cardápio no ar" : "Cardápio fora do ar"}</span>
        <div className={styles.links}>
          <Link href={`/gestao?loja=${id}`}>Abrir gestão da loja →</Link>
          {store.active && <Link href={`/cardapio/${store.slug}`}>Ver cardápio ↗</Link>}
        </div>
      </div>
      {typeof aviso === "string" && <p role="status" className={styles.notice}>{aviso}</p>}

      <section className={styles.section} aria-labelledby="loja-dados">
        <h2 id="loja-dados">Dados da loja</h2>
        <StoreForm store={store} />
      </section>

      <section className={styles.section} aria-labelledby="loja-publicacao">
        <h2 id="loja-publicacao">Publicação do cardápio</h2>
        <p className={styles.muted}>{store.active
          ? "Ao retirar o cardápio do ar, clientes deixam de acessá-lo e enviar novos pedidos."
          : "Publique para liberar o acesso dos clientes e o envio de pedidos."}</p>
        <form action={setStorePublication} className={styles.actionForm}>
          <input type="hidden" name="store" value={id} />
          <input type="hidden" name="operation" value={store.active ? "unpublish" : "publish"} />
          <button type="submit" className={store.active ? styles.secondary : styles.primary}>{store.active ? "Retirar do ar" : "Publicar cardápio"}</button>
        </form>
      </section>

      <section className={styles.section} aria-labelledby="loja-acessos">
        <h2 id="loja-acessos">Acesso à gestão</h2>
        <p className={styles.muted}>Vincule o e-mail de uma conta já verificada no Supabase.</p>
        <form action={assignOwner} className={styles.accessForm}>
          <input type="hidden" name="store" value={id} />
          <label>E-mail do responsável<input type="email" name="email" required maxLength={254} autoComplete="off" /></label>
          <button type="submit" className={styles.primary}>Conceder acesso</button>
        </form>
        {access.error && <p role="alert" className={styles.notice}>Não foi possível listar os responsáveis. Verifique se a migração de administração foi aplicada.</p>}
        {members?.length === 0 && <p className={styles.empty}>Nenhum responsável vinculado.</p>}
        {members && members.length > 0 && (
          <ul className={styles.activity}>
            {members.map((member) => (
              <li key={member.user_id}>
                <span>{member.email ?? "Conta sem e-mail"}</span>
                <form action={revokeOwner}>
                  <input type="hidden" name="store" value={id} />
                  <input type="hidden" name="user" value={member.user_id} />
                  <button type="submit" className={styles.secondary} aria-label={`Revogar acesso de ${member.email ?? member.user_id}`}>Revogar acesso</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminLayout>
  );
}

export default function Page(props: Props) {
  return <Suspense fallback={<AdminLayout title="Carregando estabelecimento…" loading />}><StoreAdmin {...props} /></Suspense>;
}
