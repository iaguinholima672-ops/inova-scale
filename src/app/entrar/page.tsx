import { connection } from "next/server";
import { Suspense } from "react";
import { Console } from "@/components/inova/console";
import { supabaseConfig } from "@/lib/inova/supabase";
import { signIn } from "./actions";

const messages = {
  login: "Confira seu e-mail e sua senha ou solicite acesso ao administrador.",
  servico: "O serviço de login está indisponível no momento. Tente novamente em instantes.",
  permissoes: "Sua conta foi autenticada, mas o sistema não conseguiu consultar as permissões. A administração precisa verificar a configuração do banco.",
} as const;

async function Login({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  await connection();
  const { erro } = await searchParams;
  const message = erro === "login" || erro === "servico" || erro === "permissoes" ? messages[erro] : null;
  return (
    <Console title="Acesse sua operação">
      {!supabaseConfig() ? (
        <aside role="status">O login ainda não está disponível. A administração precisa conferir as variáveis do Supabase no ambiente de publicação.</aside>
      ) : (
        <section>
          <h2>Entrar</h2>
          {message && <p role="alert">{message}</p>}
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
