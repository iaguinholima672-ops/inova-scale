import { saveStore } from "./actions";
import styles from "./admin.module.css";

export type Store = {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  location: string;
  hours: string;
  active: boolean;
};

export function StoreForm({ store }: { store?: Store }) {
  return (
    <form action={saveStore} className={styles.form}>
      {store && <input type="hidden" name="id" value={store.id} />}
      <label>Nome da loja<input name="name" defaultValue={store?.name} required maxLength={100} /></label>
      <label>Endereço do cardápio<input name="slug" defaultValue={store?.slug} minLength={2} maxLength={63} pattern="[a-z0-9][a-z0-9\-]*" placeholder="minha-loja" required /></label>
      <label>Descrição curta<input name="subtitle" defaultValue={store?.subtitle} maxLength={100} /></label>
      <label>Localização<input name="location" defaultValue={store?.location} maxLength={100} /></label>
      <label>Horário<input name="hours" defaultValue={store?.hours} maxLength={100} /></label>
      <button type="submit" className={styles.primary}>{store ? "Salvar dados" : "Cadastrar loja"}</button>
    </form>
  );
}
