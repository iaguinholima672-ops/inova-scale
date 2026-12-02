import Link from "next/link";
import { Console } from "@/components/inova/console";
import { assignOwner, saveStore } from "./actions";
import { notices, type NoticeCode, type Store } from "./stores";
import styles from "./platform.module.css";

export function PlatformFallback() {
  return <Console title="Administração INOVA SCALE"><p role="status">Carregando painel…</p></Console>;
}

export function Notice({ code }: { code?: string }) {
  if (!code || !Object.hasOwn(notices, code)) return null;
  const notice = notices[code as NoticeCode];
  return <p className={styles.notice} data-error={notice.error} role={notice.error ? "alert" : "status"}>{notice.text}</p>;
}

export function StatusBadge({ active }: { active: boolean }) {
  return <span className={styles.badge} data-active={active}>{active ? "Ativo" : "Inativo"}</span>;
}

export function StoreForm({ store }: { store?: Store }) {
  return (
    <form action={saveStore} className={styles.storeForm}>
      {store && <input type="hidden" name="id" value={store.id} />}
      <label>Nome do estabelecimento<input name="name" defaultValue={store?.name} required maxLength={100} /></label>
      <label>
        Endereço do cardápio
        <input name="slug" defaultValue={store?.slug} minLength={2} maxLength={63} pattern={"[a-z0-9][a-z0-9\\-]*"} required aria-describedby="slug-help" />
        <small id="slug-help">{store ? "Alterar o endereço muda o link público já compartilhado." : "Use apenas letras minúsculas, números e hífens. Ex.: restaurante-lume."}</small>
      </label>
      <label>Descrição curta<input name="subtitle" defaultValue={store?.subtitle} maxLength={100} /></label>
      <label>Localização<input name="location" defaultValue={store?.location} maxLength={100} /></label>
      <label>Horário de funcionamento<input name="hours" defaultValue={store?.hours} maxLength={100} /></label>
      <label className={styles.statusField}><input type="checkbox" name="active" defaultChecked={store?.active ?? true} aria-describedby="status-help" />Cardápio ativo</label>
      <p className={styles.fieldHelp} id="status-help">Ao desativar, o link público e os novos pedidos ficam indisponíveis. Os dados da loja são mantidos.</p>
      <button type="submit">{store ? "Salvar alterações" : "Criar estabelecimento"}</button>
    </form>
  );
}

export function StoreDetails({ store, memberCount, notice }: { store: Store; memberCount: number | null; notice?: string }) {
  return (
    <Console title={store.name} signedIn>
      <div className={styles.actions}>
        <Link href="/inova">Voltar para estabelecimentos</Link>
        <StatusBadge active={store.active} />
        {store.active && <Link href={`/cardapio/${store.slug}`}>Ver cardápio público</Link>}
        <Link href={`/gestao?loja=${store.id}`}>Abrir painel da loja</Link>
      </div>
      <Notice code={notice} />
      <section aria-labelledby="dados-loja">
        <h2 id="dados-loja">Dados do estabelecimento</h2>
        <StoreForm store={store} />
      </section>
      <section aria-labelledby="acesso-loja">
        <h2 id="acesso-loja">Acesso à gestão</h2>
        {memberCount === null
          ? <p role="alert">Não foi possível carregar a quantidade de acessos.</p>
          : <p>{memberCount === 1 ? "1 conta vinculada." : `${memberCount} contas vinculadas.`}</p>}
        <p>Vincule uma conta que já tenha um e-mail verificado. Essa ação dá acesso apenas à gestão deste estabelecimento.</p>
        <form action={assignOwner}>
          <input type="hidden" name="store" value={store.id} />
          <label>E-mail do responsável<input name="email" type="email" autoComplete="off" required maxLength={254} /></label>
          <button type="submit">Conceder acesso</button>
        </form>
      </section>
    </Console>
  );
}
