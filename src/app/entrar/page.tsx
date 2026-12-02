import { connection } from "next/server";
import { Suspense } from "react";
import { Console } from "@/components/inova/console";
import { supabaseConfig } from "@/lib/inova/supabase";
import { signIn } from "./actions";

async function Login({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  await connection();
  const { erro } = await searchParams;
  return (
    <Console title="Acesse sua operação">
      {!supabaseConfig() ? (
        <aside>Conecte o Supabase nas configurações do ambiente para habilitar o acesso.</aside>
      ) : (
        <section>
          <h2>Entrar</h2>
          {erro && <p role="alert">Confira suas credenciais ou solicite acesso ao administrador.</p>}
          <form action={signIn}>
            <label>E-mail<input name="email" type="email" autoComplete="username" maxLength={254} required /></label>
            <label>Senha<input name="password" type="password" autoComplete="current-password" maxLength={256} required /></label>
            <button type="submit">Entrar</button>
          </form>
        </section>
      )}
    </Console>
  );
}

export default function Page(props: { searchParams: Promise<{ erro?: string }> }) {
  return <Suspense fallback={<Console title="Carregando acesso…" />}><Login {...props} /></Suspense>;
}
