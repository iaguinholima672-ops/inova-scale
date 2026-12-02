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