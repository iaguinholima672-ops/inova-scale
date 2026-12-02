import Link from "next/link";
import type { ReactNode } from "react";
import { signOut } from "@/app/entrar/actions";
import styles from "./console.module.css";

export function Console({ title, signedIn, children }: { title: string; signedIn?: boolean; children?: ReactNode }) {
  return (
    <main className={styles.shell}>
      <header className={styles.nav}>
        <Link href="/">INOVA <span>SCALE</span></Link>
        {signedIn && (
          <nav aria-label="Área de gestão">
            <Link href="/gestao">Gestão</Link>
            <Link href="/inova">Plataforma</Link>
            <form action={signOut}><button type="submit">Sair</button></form>
          </nav>
        )}
      </header>
      <div className={styles.content}>
        <h1>{title}</h1>
        {children}
      </div>
    </main>
  );
}
