# Separa??o do front-end

## Escopo desta etapa

A SPA React/Vite foi movida para `frontend/`, com npm workspaces e um ?nico lockfile na raiz. Os comandos `dev`, `build`, `lint`, `preview` e `deploy` continuam dispon?veis na raiz. Os scripts de desenvolvimento e preview encaminham argumentos ao Vite.

Nenhum servidor, banco fict?cio ou endpoint novo foi criado. As depend?ncias e suas vers?es foram preservadas. `AGENTS.md`, que j? estava fora do controle de vers?o, n?o foi alterado.

## Responsabilidades

- `pages/`: p?ginas e navega??o existentes.
- `pages/admin/setup/`: componentes de apresenta??o de cada aba; `useSetup` mant?m o estado acima das abas para preservar entradas ao altern?-las.
- `services/http/client.ts`: URL, headers, token, fetch e tratamento HTTP existentes.
- `services/ApiService.ts`: endpoints e tipos de resposta esperados pelo cliente.
- `services/AuthService.ts`: valida??o de entrada, chamadas de autentica??o e sess?o do navegador.
- `services/VoteService.ts`: encaminhamento de opera??es de vota??o para a API.
- `types/api.ts`: formatos esperados pelo cliente; tipagem est?tica n?o valida JSON em runtime.
- `utils/participantsCsv.ts`: parser extra?do sem mudar suas regras de aceita??o.
- `utils/participantDisplay.ts` e `utils/download.ts`: apresenta??o e download compartilhados.

Os arquivos de configura??o do Vite, TypeScript, ESLint e ambiente pertencem ao front-end. N?o mover servi?os que dependem de `sessionStorage`, `localStorage` ou `import.meta.env` para um futuro servidor.

## Compatibilidade preservada

Rotas, caminhos HTTP, payloads, chaves de armazenamento, confirma??es de exclus?o/reset e formato do JSON exportado permanecem iguais. O CSS ativo e o favicon foram mantidos. A configura??o de deploy continua em GitHub Pages com `gh-pages`, agora publicando `frontend/dist/`.

A extra??o das abas n?o altera o primeiro acesso ao Setup nem resolve a configura??o de PIN. Esses fluxos dependem de decis?es de autentica??o que n?o fazem parte desta etapa.

## Pend?ncias de integra??o

1. `frontend/src/db/database.ts` continua ausente. Participants, Results, Export e Debug ainda dependem dele; n?o foram substitu?dos por mocks nem exclu?dos da compila??o.
2. A API n?o existe neste reposit?rio. Resultados locais e remotos ainda podem representar bases diferentes.
3. Definir persist?ncia oficial, elegibilidade, exclus?o de participantes e migra??o de dados antes de conectar todas as telas ? API.
4. Resolver configura??o inicial de PIN, sess?o/token e prote??o de Setup/Debug conjuntamente.
5. Alinhar Vite base path, router e fallback para publica??o em `/campvote/`, preservando o uso local.
6. QR Code local, fontes locais, cache offline, valida??o CSV mais completa e testes automatizados permanecem para pr?ximas etapas.

Os utilit?rios de hash/dispositivo e as depend?ncias Dexie/QR/Tailwind foram mantidos at? essa defini??o. Foram removidos apenas o CSS do template e seus assets sem refer?ncias internas; o favicon em uso foi preservado.

## Valida??o

Ap?s a movimenta??o, o TypeScript reproduziu os 12 erros anteriores relacionados ao banco ausente. Esse ? um bloqueio do build completo, n?o um resultado de build aprovado.

Comandos da raiz:

```bash
npm ci
npm run lint
npm run build
npm run dev -- --host
npm run preview -- --host
```

Ap?s recuperar a integra??o, verificar login, troca de abas com dados preenchidos, importa??o por sele??o e arrastar/soltar, cadastro e elegibilidade, confirma??o/cancelamento de voto, rankings, exporta??o e resets em uma base descart?vel.
