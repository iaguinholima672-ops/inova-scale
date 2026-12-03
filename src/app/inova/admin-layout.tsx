import Link from "next/link";
import type { ReactNode } from "react";
import { signOut } from "@/app/entrar/actions";
import styles from "./admin.module.css";

export function AdminLayout({ title, children, store, loading = false }: {
  title: string;
  children?: ReactNode;
  store?: boolean;
  loading?: boolean;
}) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerContents}>
          <Link href="/inova" className={styles.brand}>
            <span className={styles.brandMark} aria-hidden="true">I</span>
            INOVA <span className={styles.brandAccent}>SCALE</span>
          </Link>
          {!loading && (
            <nav className={styles.navigation} aria-label="Administração">
              <Link href="/inova" aria-current={store ? undefined : "page"}>Visão geral</Link>
              <Link href="/inova#lojas">Lojas</Link>
              <Link href="/inova#auditoria">Auditoria</Link>
              <form action={signOut}><button className={styles.signOut} type="submit">Sair</button></form>
            </nav>
          )}
        </div>
      </header>
      <main className={styles.main} aria-busy={loading}>
        {store && <Link href="/inova#lojas" className={styles.back}>← Estabelecimentos</Link>}
        <h1>{title}</h1>
        {children}
      </main>
    </div>
  );
}
