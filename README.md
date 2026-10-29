# CampVote

Sistema de votação para acampamentos, retiros e eventos presenciais. Opera **sem internet pela rede local**, com front-end, API e PostgreSQL no servidor do organizador. O servidor precisa permanecer ligado.

Participantes entram com QR Codes individuais. Organizadores entram com e-mail e senha.

## Funcionalidades

- Cadastro, edição, ativação/bloqueio e importação CSV de participantes.
- Emissão, impressão, revogação e regeneração de cartões QR.
- Categorias, elegibilidade, abertura/fechamento e confirmação de votos.
- Um voto por participante **e por dispositivo** em cada categoria, sem autovoto.
- Resultados agregados, dashboard e exportação JSON/QR local.
- Sessões expirantes e revogáveis, permissões no servidor.

Os votos não podem ser editados. Excluir um participante preserva seu histórico; excluir explicitamente uma categoria ou resetar o evento remove os votos correspondentes. A aplicação não expõe escolhas individuais ao organizador, mas o banco contém a relação eleitor/candidato: não há anonimato criptográfico perante quem administra o banco.

## Organização

```text
frontend/        React 19, Vite 8, TypeScript, Zustand, CSS
backend/         NestJS, Prisma, PostgreSQL, autenticação e votação
infrastructure/  Proxy HTTPS Caddy
docs/            Histórico da refatoração e implementação
compose.yaml     Ambiente de execução
package.json     npm workspaces e scripts da raiz
package-lock.json
```

A separação em `frontend/` foi preservada. Os acessos antigos ao Dexie ausente foram substituídos por API; o PostgreSQL é a fonte oficial dos dados. Configuração do Vite, tipos do navegador, estado e serviços HTTP continuam no front-end.

## Começar

Requer Node.js 24 e PostgreSQL, ou Docker Compose. Consulte [instruções completas](backend/README.md) para configurar segredos, aplicar migrations, criar o primeiro administrador e preparar HTTPS nos dispositivos.

```sh
npm ci
npm run build
npm run migrate --workspace=@campvote/backend
npm run admin:create --workspace=@campvote/backend
```

Os dois últimos comandos exigem as variáveis descritas em [backend/.env.example](backend/.env.example) e no manual. Não há credenciais padrão ou cadastro público de administradores.

Em terminais separados:

```sh
npm run dev:backend
npm run dev
```

Para Docker, preencha [.env.example](.env.example) em `.env` e execute `docker compose up --build -d`. Prepare a confiança no certificado local conforme o manual antes de usar câmera/QR na rede.

## Comandos

| Comando | Função |
| --- | --- |
| `npm run dev` | Vite; aceita `-- --host` |
| `npm run dev:backend` | API compilada em modo watch |
| `npm run build` | Compila front-end e back-end |
| `npm run lint` | ESLint do front-end |
| `npm test` | Testes unitários de segurança |
| `npm run test:integration` | HTTP + PostgreSQL descartável; requer `TEST_DATABASE_URL` |
| `npm run preview` | Preview dos arquivos estáticos; não inicia a API |
| `npm run deploy` | Publica somente o front-end no GitHub Pages |

GitHub Pages não hospeda a API ou o banco e não é o ambiente completo do evento. O uso offline pressupõe imagens/dependências já instaladas. Sem conexão com o servidor local, novos votos não são aceitos.

## Documentação

- [Execução, segurança e endpoints](backend/README.md)
- [Modelo de dados](backend/prisma/schema.prisma)
- [OpenAPI](backend/openapi.json)
- [Mudanças e validação](docs/backend-auth.md)
- [Etapa anterior: separação do front-end](docs/frontend-refactor.md)
