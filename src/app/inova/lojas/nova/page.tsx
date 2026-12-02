import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { Console } from "@/components/inova/console";
import { requireAdmin } from "@/lib/inova/supabase";
import { single, type SearchParams } from "../../stores";
import { Notice, PlatformFallback, StoreForm } from "../../ui";

async function NewStore({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await connection();
  await requireAdmin();
  const notice = single((await searchParams).aviso);
  return (
    <Console title="Novo estabelecimento" signedIn>
      <Link href="/inova">Voltar para estabelecimentos</Link>
      <Notice code={notice} />
      <section aria-labelledby="dados-loja">
        <h2 id="dados-loja">Dados do estabelecimento</h2>
        <StoreForm />
      </section>
    </Console>
  );
}

export default function Page(props: { searchParams: Promise<SearchParams> }) {
  return <Suspense fallback={<PlatformFallback />}><NewStore {...props} /></Suspense>;
}
