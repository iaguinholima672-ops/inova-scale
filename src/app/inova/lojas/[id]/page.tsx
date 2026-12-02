import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Console } from "@/components/inova/console";
import { uuid } from "@/lib/inova/forms";
import { requireAdmin } from "@/lib/inova/supabase";
import { single, storeColumns, type SearchParams } from "../../stores";
import { PlatformFallback, StoreDetails } from "../../ui";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> };

async function StorePage({ params, searchParams }: Props) {
  await connection();
  const db = await requireAdmin();
  const { id } = await params;
  if (!uuid.test(id)) notFound();
  const [store, members, query] = await Promise.all([
    db.from("inova_stores").select(storeColumns).eq("id", id).maybeSingle(),
    db.from("inova_members").select("store_id", { count: "exact", head: true }).eq("store_id", id),
    searchParams,
  ]);
  if (store.error) return (
    <Console title="Dados do estabelecimento" signedIn>
      <p role="alert">Não foi possível carregar o estabelecimento. Tente novamente.</p>
      <Link href="/inova">Voltar para estabelecimentos</Link>
    </Console>
  );
  if (!store.data) notFound();
  return <StoreDetails store={store.data} memberCount={members.error ? null : members.count} notice={single(query.aviso)} />;
}

export default function Page(props: Props) {
  return <Suspense fallback={<PlatformFallback />}><StorePage {...props} /></Suspense>;
}
