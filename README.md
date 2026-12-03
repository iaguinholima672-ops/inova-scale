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
   | `SUPABASE_SERVICE_ROLE_KEY` | Chave privada, usada pelo servidor para receber e publicar GLBs e registrar gerações 3D |
   | `MESHY_API_KEY` | Chave com créditos para a API Image to 3D da Meshy |

   Em ambiente com rede restrita, permita o host do seu projeto Supabase,
   `api.meshy.ai` para a geração, `assets.meshy.ai` para importar o GLB e `fonts.googleapis.com` e
   `fonts.gstatic.com` para o build. O provedor precisa conseguir ler a
   foto pública no Storage. Os links dos GLBs usam `assets.meshy.ai`.
4. Inicie a aplicação e acesse `/entrar` com a conta administrativa.
   Em `/inova`, cadastre um estabelecimento. Na ficha da loja, conceda acesso
   a um responsável que já tenha uma conta verificada no Supabase Auth.
   O painel registra mudanças na loja, na publicação e nos acessos depois
   da [migração de administração](supabase/migrations/20261202040000_inova_admin_operations.sql).
5. Em `/gestao`, cadastre produtos e envie fotos. Volte à ficha da loja em
   `/inova` e escolha **Publicar cardápio**. Em `/cardapio/<slug>`, faça um
   pedido usando o nome do cliente e confira se ele aparece na gestão.
6. Para usar 3D sem Meshy, aplique a [migração de envios manuais](supabase/migrations/20261202050000_inova_manual_models.sql).
   Configure `SUPABASE_SERVICE_ROLE_KEY` nas variáveis do servidor no
   Netlify. Em `/gestao`, abra um produto e escolha **Enviar modelo**.
   Use um GLB de até 32 MB com a geometria e as texturas no próprio
   arquivo. O envio vai direto para o bucket privado no Supabase. Em
   **Modelos 3D**, confira a prévia e escolha **Aprovar e publicar modelo**.
   O cliente verá **Veja seu prato antes de pedir** no detalhe do produto
   disponível. **Retirar modelo do cardápio** desativa o acesso público.
7. Se quiser gerar um modelo pela Meshy, configure também `MESHY_API_KEY`.
   No produto, envie três fotos do mesmo prato: frente a 45°, de cima e
   lado oposto a 45°. O navegador redimensiona as imagens antes de enviar.
   Confirme o uso de créditos e use **Atualizar status** para acompanhar.
   Confira a prévia e aprove o resultado; nenhuma geração publica sozinha.
   A foto pública do cardápio permanece separada das três referências.
   Cada loja tem limite de cinco solicitações de geração a cada 24 horas.

A rota `/` apresenta a demonstração London Pub; `/demo/lume` mantém a demonstração 3D da Lume. A London usa fotos ilustrativas e só deve ganhar visualização 3D quando houver um GLB próprio aprovado. Os cardápios reais
em `/cardapio/<slug>` usam o catálogo e os preços do Supabase. Pedidos
enviados pelo cardápio registram itens no painel e não cobram valores.


## Ver o prato na mesa

No celular, abra um prato com o selo **3D**. Arraste o modelo para girar ou toque em **Ver na minha mesa**.
O botão aparece quando o aparelho e o navegador têm suporte a realidade aumentada.
Use Safari com Quick Look no iPhone ou Chrome com WebXR/Scene Viewer em um Android compatível.
Aponte para uma mesa bem iluminada e siga a instrução da câmera para posicionar o prato.
Sem suporte ou sem permissão da câmera, a visualização 3D continua disponível.
A escala de um prato real depende das medidas do arquivo GLB; confirme o tamanho e a orientação
em um celular antes de publicar cada modelo. Os oito modelos da demonstração Lume são recriações ilustrativas baseadas nas fotos do menu,
com textura embutida, geometria indexada e um limite de 1 MiB por prato. Eles não
substituem arquivos capturados dos pratos reais.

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
