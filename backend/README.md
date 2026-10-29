# CampVote API

API NestJS/TypeScript, PostgreSQL e Prisma. O front-end permanece em `frontend/` e acessa `/api` na mesma origem. Node.js 24 é a versão usada nos builds e Dockerfiles.

## Execução local

1. Na raiz, execute `npm ci`.
2. Copie `backend/.env.example` para `backend/.env` e configure um PostgreSQL local vazio. Gere `JWT_SECRET` com `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Não reutilize os placeholders.
3. Execute `npm run build` e `npm run migrate --workspace=@campvote/backend`.
4. Crie um administrador pelo comando abaixo.
5. Em terminais separados, execute `npm run dev:backend` e `npm run dev`. O Vite encaminha `/api` para `localhost:3001`.

O comando `dev:backend` observa o JavaScript compilado; execute `node node_modules/typescript/bin/tsc -p backend/tsconfig.json --watch` em outro terminal se quiser recompilação contínua.

Primeiro administrador: defina temporariamente `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` no ambiente e execute `npm run admin:create --workspace=@campvote/backend`. A senha deve ter 12–128 caracteres. Remova essas variáveis depois. O comando não substitui contas existentes e não há cadastro público. Em PowerShell, prefira solicitar a senha com `Read-Host -AsSecureString`, convertê-la somente para a variável de ambiente do processo e limpar a variável no final; não escreva a senha no histórico do terminal.

## Docker e rede local

Copie `.env.example` da raiz para `.env`. Defina `POSTGRES_PASSWORD` (hexadecimal aleatório evita caracteres especiais na URL), `JWT_SECRET` e `APP_HOST`. Execute:

```sh
docker compose up --build -d
docker compose logs backend
```

As migrations são aplicadas ao iniciar o back-end. O banco não expõe porta pública. Caddy serve a SPA, o fallback das rotas e `/api` por HTTPS. `APP_HOST` deve ser o IP/nome do servidor acessível pelos dispositivos; `localhost` só atende ao próprio computador.

Caddy usa uma autoridade certificadora local (`tls internal`). Exporte **somente** o certificado público `root.crt` de `/data/caddy/pki/authorities/local/root.crt` no contêiner `web` e instale a confiança nos dispositivos do evento. Nunca distribua a chave privada. Alternativamente, configure um certificado de autoridade já confiável. A câmera e cookies seguros exigem HTTPS confiável no navegador. Para desenvolvimento no próprio computador, `http://localhost` é aceito.

Para o administrador inicial em Docker, forneça as variáveis pelo ambiente e use `docker compose exec -e ADMIN_NAME -e ADMIN_EMAIL -e ADMIN_PASSWORD backend npm run admin:create`. Elas não são incorporadas à imagem.

Baixe imagens e dependências antes do evento. Depois de preparado, o sistema funciona pela LAN sem internet, com servidor ligado. Não há fila de votos desconectados: perder a conexão impede autenticação e votação. GitHub Pages pode hospedar arquivos estáticos, mas não substitui API/banco/HTTPS local.

`TRUST_PROXY=1` só é apropriado com exatamente um proxy confiável e API inacessível diretamente, como no Compose. Isso permite limites pelo IP real. Nunca habilite essa opção expondo a API diretamente à internet. O limitador de IP em memória destina-se a uma instância; limites por identidade são persistidos no PostgreSQL.

## Uso

1. Entre como organizador com e-mail e senha.
2. Cadastre/importe participantes; gerencie dados, status, elegibilidade e emita/regere/revogue cartões.
3. Imprima o QR na emissão, inclusive por “Salvar como PDF”. Só hashes são guardados; fechar a tela exige regenerar para obter outro cartão. O QR não contém dados pessoais, embora o cartão impresso mostre o nome fora do código.
4. Abra uma categoria. O participante apresenta seu QR pela câmera ou scanner. O servidor valida o QR e o participante.
5. O participante confirma seu voto. O servidor determina eleitor pela sessão. Resultados e exportações são administrativos e agregados.


## Autenticação e segurança

- Token QR aleatório de 32 bytes (base64url); apenas SHA-256 no banco.
- Senhas: Argon2id, memória 19 MiB, duas iterações, paralelismo 1.
- Access JWT HS256: cinco minutos; sessão: prazo absoluto de 12 horas. Refresh opaco rotativo, apenas hash persistido, cookie HttpOnly/SameSite=Strict/Secure em produção. Reutilizar refresh consumido revoga a sessão inteira.
- Em cada acesso, o servidor verifica sessão, identidade e credencial. Bloqueios e revogações invalidam sessões. A troca de senha revoga as sessões do administrador.
- Guards negam acesso por padrão. Participantes não acessam usuários administrativos, resultados. Administradores não votam com sessão administrativa.
- Toda mutação exige `Origin` permitido e `X-Campvote-Request: 1`, além da autenticação aplicável. CORS usa lista explícita. Clientes CLI também devem fornecer esses cabeçalhos.
- Não registrar bodies, cookies, Authorization, QR, senhas ou escolhas de voto em proxies/observabilidade. A API não registra esses dados.
- Votos têm unicidade por eleitor/categoria; transações serializáveis com retry tratam concorrência. Trigger SQL impede UPDATE de voto. Exclusão de categoria e reset continuam removendo votos mediante operação administrativa explícita; exclusão de participante é lógica.
- O sigilo é na API/interface. O banco contém relação eleitor/candidato e pode ser inspecionado por quem administra o PostgreSQL. Não é uma urna com anonimato criptográfico.

## Contratos HTTP

Swagger interativo: `http://localhost:5173/api/docs` em desenvolvimento, através do proxy do Vite para manter a origem autorizada. O contrato exportado fica em `openapi.json`, gerado com `npm run openapi --workspace=@campvote/backend`. Em produção, Swagger não é exposto.

Todos os caminhos abaixo começam com `/api`. GET retorna 200, POST 201, PATCH/DELETE 200. Erros de entrada retornam 400; credenciais/sessão inválidas, 401; perfil/origem, 403; ausência, 404; conflito/duplicidade, 409; limite, 429. Formato: `{ statusCode, code, message, requestId }` (`requestId` nos erros do filtro).

| Método e rota | Acesso / payload |
| --- | --- |
| POST `/admin/auth/login` | Público; `{ email, password }` |
| POST `/admin/auth/refresh` | Cookie refresh de admin |
| GET `/admin/auth/me` | Admin |
| POST `/admin/auth/logout` | Sessão autenticada; revoga sessão |
| POST `/admin/auth/password` | Admin; `{ password, newPassword }` |
| POST `/auth/qr/validate` | Público; `{ token }`; retorna `{ valid }` |
| POST `/auth/qr/login` | Público; `{ token }` |
| POST `/auth/refresh` | Cookie refresh de participante |
| GET `/auth/me` | Participante |
| POST `/auth/logout` | Sessão autenticada |
| GET, POST `/admin/users` | Admin; POST `{ name, birthDate }` |
| GET, PATCH, DELETE `/admin/users/:id` | Admin; PATCH campos opcionais do cadastro; DELETE lógico |
| PATCH `/admin/users/:id/status` | Admin; `{ status: ACTIVE/INACTIVE/BLOCKED }` |
| POST `/admin/users/:id/qrcode` | Admin; emite somente se não houver QR ativo |
| POST `/admin/users/:id/qrcode/regenerate` | Admin; revoga anterior e emite novo |
| POST `/admin/users/:id/qrcode/revoke` | Admin; revoga QR e sessões |
| GET `/admin/eligibility` | Admin |
| PATCH `/admin/users/:id/eligibility/:categoryId` | Admin; `{ eligible: boolean }` |
| GET `/categories`, `/categories/:id/candidates` | Autenticado; candidatos contêm apenas ID/nome |
| POST `/votes` | Participante; `{ categoryId, votedUserId }`; retorna recibo sem escolha |
| GET `/votes/has-voted/:categoryId` | Participante; consulta própria identidade |
| GET `/votes/results/:categoryId` | Admin; `{ userId, userName, count }[]` |
| GET `/admin/dashboard/stats` | Admin; estatísticas e categorias |
| POST `/admin/categories/:id/toggle-voting` | Admin |
| POST `/setup/import-participants` | Admin; `{ participants: [{ name, birthDate }] }`, até 5000; atômico |
| POST, DELETE `/setup/categories[/:id]` | Admin; criação `{ name, description? }`; exclusão inclui votos |
| POST `/setup/reset` | Admin; `{ password, confirmation: "RESETAR" }` |

Compatibilidade: GET `/users` e DELETE `/setup/participants/:id` são aliases administrativos. Login antigo e configuração de PIN admin foram removidos conforme a mudança aprovada. O JSON exportado preserva `exportedAt`, `summary` e `results`, sem votos individuais. Geração de QR usa biblioteca local.

## Testes

```sh
npm run build
npm run lint
npm test
```

Para integração, crie **exclusivamente** um banco descartável chamado `campvote_test`. A suíte recusa outro nome e limpa suas tabelas a cada caso. Defina `DATABASE_URL` para esse banco, aplique `npm run migrate --workspace=@campvote/backend`, defina `TEST_DATABASE_URL` com a mesma conexão e execute `npm run test:integration`.

Os testes iniciam a API numa porta aleatória e usam HTTP e PostgreSQL reais. Incluem credenciais válidas/inválidas, QR, bloqueio/revogação, permissões, rotação/replay de refresh, expiração, CSRF, concorrência de voto, exclusão lógica, importação atômica e reset. Nenhuma credencial real é usada.

## Operação e dados existentes

Faça backup com `pg_dump` e restaure com `pg_restore` em ambiente separado antes do evento. Guarde configuração e certificados com acesso restrito. Alterar `JWT_SECRET` invalida JWTs emitidos. Não coloque backups ou segredos no Git.

Não há migração automática de bancos de navegador: o módulo Dexie original estava ausente. A aplicação não lê, apaga ou importa dados de IndexedDB. Use CSV para participantes; votos históricos de outra instalação exigem um formato de origem validado antes de qualquer importação. `AuthRate` expirado pode ser limpo periodicamente com `DELETE FROM "AuthRate" WHERE "expiresAt" < now()`.

As versões de Prisma CLI/client permanecem alinhadas em 6.19.0. Não aplique `npm audit fix --force` sem revisar migrations e compatibilidade; consulte o relatório de validação em `../docs/backend-auth.md` para limitações verificadas.

## Simplificação do TCC

A migration `202610280001_simplify_auth` remove os dados de auditoria, MFA e dispositivos autorizados. A migration inicial permanece intacta para manter compatibilidade com bancos existentes. Aplique com `npm run migrate --workspace=@campvote/backend`. Participantes, votos e sessões são preservados; hashes antigos de votos permanecem imutáveis. Novos hashes usam eleitor, categoria e data. Cada participante pode votar uma vez por categoria, inclusive compartilhando navegador com outros participantes após sair da sessão.
