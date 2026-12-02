# inova-scale

## Desenvolvimento

```bash
npm ci
npm run dev
```

ESLint e Tailwind CSS IntelliSense são recomendados em `.vscode/extensions.json`.
O Tailwind CSS v4 usa o ponto de entrada `src/app/globals.css`.

## Verificações

```bash
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
```

As animações, o 3D e a rolagem suave devem ser carregados apenas nos componentes
client que os utilizarem. O Playwright inicia o servidor de desenvolvimento
automaticamente ao executar os testes.

## Ativar o SaaS no Supabase existente

1. Revise o schema atual do seu projeto Supabase e compare os nomes com
   [a migração INOVA](supabase/migrations/20261202020000_inova_core.sql).
   Execute as migrações numeradas em ordem antes do primeiro deploy. A inicial cria tabelas com prefixo `inova_` e o bucket público
   `inova-photos` para imagens de catálogo. Aplique a migração uma vez,
   de preferência validando primeiro num ambiente de desenvolvimento.
2. No Supabase Auth, crie a conta de `iaguinholima672@gmail.com` e confirme
   o endereço após verificar que ele pertence ao administrador. Depois
   execute [bootstrap-admin.sql](supabase/bootstrap-admin.sql) no SQL Editor.
   A permissão fica vinculada ao UUID da conta.
3. Defina estas variáveis no ambiente do servidor. Em desenvolvimento,
   elas podem ficar em `.env.local`, que é ignorado pelo Git. A URL e a
   chave pública também podem usar os nomes `NEXT_PUBLIC_SUPABASE_URL`
   e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` fornecidos pelo Supabase.

   | Variável | Uso |
   | --- | --- |
   | `SUPABASE_URL` | URL HTTPS do projeto existente |
   | `SUPABASE_PUBLISHABLE_KEY` | Chave pública do projeto (a chave anon legada também funciona) |
   | `SUPABASE_SERVICE_ROLE_KEY` | Chave privada, usada pelo servidor para registrar as gerações 3D |
   | `MESHY_API_KEY` | Chave com créditos para a API Image to 3D da Meshy |

   Em ambiente com rede restrita, permita o host do seu projeto Supabase,
   `api.meshy.ai` para a geração, `assets.meshy.ai` para importar o GLB e `fonts.googleapis.com` e
   `fonts.gstatic.com` para o build. O provedor precisa conseguir ler a
   foto pública no Storage. Os links dos GLBs usam `assets.meshy.ai`.
4. Inicie a aplicação e acesse `/entrar` com a conta administrativa.
   Em `/inova`, cadastre um estabelecimento e conceda acesso a um
   responsável que já tenha uma conta verificada no Supabase Auth.
5. Em `/gestao`, cadastre produtos, envie fotos e abra o cardápio do
   estabelecimento pelo link da tela. Em `/cardapio/<slug>`, faça um
   pedido usando o nome do cliente e confira se ele aparece na gestão.
6. Em `/gestao`, abra um produto com foto e selecione **Gerar modelo 3D
   da foto**. Consulte a tarefa com **Atualizar status** e baixe o GLB
   quando estiver concluído. O limite é de cinco solicitações a cada 24 h
   por estabelecimento. Um envio ambíguo precisa ser conferido na Meshy
   antes de liberar nova tentativa desse produto. O link de download
   tem validade definida pela Meshy. Use **Atualizar status** para obter
   um link atualizado. **Aprovar e publicar modelo** grava o GLB
   autossuficiente de até 32 MB no bucket privado `inova-models` e habilita
   a visualização interativa no prato. **Retirar modelo do cardápio**
   desativa a visualização pública.

A rota `/` conserva o cardápio de demonstração da Lume. Os cardápios reais
em `/cardapio/<slug>` usam o catálogo e os preços do Supabase. Pedidos
enviados pelo cardápio registram itens no painel e não cobram valores.


## Painel da plataforma

Entre em `/entrar` com uma conta administradora para abrir `/inova`.
A visão geral mostra quantos estabelecimentos existem e quantos cardápios
estão ativos. Na lista, é possível buscar por nome e filtrar pelo status.

Use **Novo estabelecimento** para criar uma loja e **Administrar** para
editar seus dados ou vincular uma conta com e-mail verificado. Alterar o
endereço do cardápio muda o link público; desativá-lo torna esse link e os
novos pedidos indisponíveis sem apagar os dados.

O painel usa as permissões e tabelas já existentes. Esta atualização não
requer migração nem novas variáveis de ambiente.

## Deploy manual no Netlify

O ZIP contém o código-fonte. Extraia o arquivo, abra um terminal na pasta
`inova-scale` e rode:

```bash
npm ci
npx netlify-cli login
npx netlify-cli deploy --prod --context production
```

Ao rodar o deploy, escolha o site Netlify existente ou crie um quando
solicitado. Configure as variáveis reais do Supabase e da Meshy em
**Site configuration → Environment variables** e refaça o deploy após
alterá-las. Aplique as migrações no Supabase antes de testar
`/entrar`, `/inova` e `/gestao`.

O Netlify usa sua integração Next.js para empacotar as funções e o servidor.
O formulário de arrastar arquivos (Netlify Drop) serve para sites estáticos.
As ações de autenticação e pedidos deste projeto precisam do comando
de build e deploy acima.
