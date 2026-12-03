import { connection } from "next/server";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/inova/supabase";
import { AdminLayout } from "../../admin-layout";
import styles from "../../admin.module.css";
import { StoreForm } from "../../store-form";

type Props = { searchParams: Promise<{ aviso?: string }> };

async function NewStore({ searchParams }: Props) {
  await connection();
  await requireAdmin();
  const { aviso } = await searchParams;

  return (
    <AdminLayout title="Novo estabelecimento" store>
      {typeof aviso === "string" && <p role="status" className={styles.notice}>{aviso}</p>}
      <section className={styles.section} aria-labelledby="dados-loja">
        <h2 id="dados-loja">Dados do estabelecimento</h2>
        <p className={styles.muted}>O cardápio fica fora do ar até ser publicado.</p>
        <StoreForm />
      </section>
    </AdminLayout>
  );
}

export default function Page(props: Props) {
  return <Suspense fallback={<AdminLayout title="Carregando cadastro…" loading />}><NewStore {...props} /></Suspense>;
}
