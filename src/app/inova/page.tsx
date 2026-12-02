import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { Console } from "@/components/inova/console";
import { requireAdmin } from "@/lib/inova/supabase";
import { assignOwner, saveStore } from "./actions";

type Store = { id: string; name: string; slug: string; subtitle: string; location: string; hours: string; active: boolean };

function StoreForm({ store }: { store?: Store }) {
  return (
    <form action={saveStore}>
      {store && <input type="hidden" name="id" value={store.id} />}
      <label>Nome<input name="name" defaultValue={store?.name} required maxLength={100} /></label>
      <label>Endereço do cardápio<input name="slug" defaultValue={store?.slug} minLength={2} maxLength={63} pattern="[a-z0-9][a-z0-9\-]*" required /></label>
      <label>Descrição curta<input name="subtitle" defaultValue={store?.subtitle} maxLength={100} /></label>
      <label>Localização<input name="location" defaultValue={store?.location} maxLength={100} /></label>
      <label>Horário<input name="hours" defaultValue={store?.hours} maxLength={100} /></label>
      <label><input type="checkbox" name="active" defaultChecked={store?.active ?? true} />Cardápio ativo</label>
      <button type="submit">{store ? "Salvar" : "Criar estabelecimento"}</button>
    </form>
  );
}

async function Admin({ searchParams }: { searchParams: Promise<{ aviso?: string }> }) {
  await connection();
  const db = await requireAdmin();
  const [{ aviso }, { data, error }] = await Promise.all([
    searchParams, db.from("inova_stores").select("id,name,slug,subtitle,location,hours,active").order("name"),
  ]);
  return (
    <Console title="Administração INOVA SCALE" signedIn>
      {aviso && <p role="status">{aviso}</p>}
      <section><h2>Novo estabelecimento</h2><StoreForm /></section>
      <section>
        <h2>Estabelecimentos</h2>
        {error && <p role="alert">Não foi possível carregar os estabelecimentos.</p>}
        {data?.length === 0 && <p>Ainda não há estabelecimentos cadastrados.</p>}
        {data?.map((store) => (
          <article key={store.id}>
            <h3>{store.name}</h3>
            <Link href={`/gestao?loja=${store.id}`}>Abrir gestão</Link>
            {" · "}
            <Link href={`/cardapio/${store.slug}`}>Ver cardápio</Link>
            <StoreForm store={store} />
            <form action={assignOwner}>
              <input type="hidden" name="store" value={store.id} />
              <label>E-mail verificado do responsável<input type="email" name="email" maxLength={254} required /></label>
              <button type="submit">Conceder acesso</button>
            </form>
          </article>
        ))}
      </section>
    </Console>
  );
}

export default function Page(props: { searchParams: Promise<{ aviso?: string }> }) {
  return <Suspense fallback={<Console title="Carregando plataforma…" />}><Admin {...props} /></Suspense>;
}
