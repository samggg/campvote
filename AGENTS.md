# AGENTS.md — CampVote

## Visão Geral

CampVote é um sistema de votação para acampamentos, retiros e eventos presenciais.
Funciona **100% offline** — todos os dados ficam no browser do organizador (IndexedDB) e a votação acontece por rede local sem internet.

**Repositório**: `samggg/campvote`
**Linguagem principal**: TypeScript (React)
**Deploy**: GitHub Pages (estático, SPA)

---

## Stack & Versões

| Camada           | Tecnologia                     | Versão      |
| ---------------- | ------------------------------ | ----------- |
| Bundler          | Vite                           | 8.x         |
| Framework        | React                          | 19.x        |
| Linguagem        | TypeScript                     | 5.9.x       |
| Banco de dados   | Dexie.js (IndexedDB wrapper)   | 4.3.x       |
| Estado global    | Zustand                        | 5.x         |
| Roteamento       | React Router DOM               | 7.x         |
| Estilização      | CSS puro (`index.css`) + Tailwind (dev dep, pode não estar em uso ativo) |
| Ícones           | Lucide React                   | 0.577.x     |
| QR Code          | react-qrcode-logo + qrcode     |             |

---

## Arquitetura

### Estrutura de diretórios

```
campvote/
├── index.html               # Entry point HTML
├── vite.config.ts            # Vite — base: '/'
├── tsconfig.app.json         # TypeScript strict mode
├── eslint.config.js          # ESLint flat config
├── package.json
├── public/
│   ├── favicon.svg
│   └── icons.svg
└── src/
    ├── main.tsx              # ReactDOM.createRoot
    ├── App.tsx               # BrowserRouter + todas as rotas
    ├── App.css               # CSS legado do template Vite (NÃO USADO — pode ser removido)
    ├── index.css             # Design system completo (variáveis, componentes, animações)
    ├── assets/               # Imagens estáticas (hero.png, react.svg, vite.svg)
    ├── types/
    │   └── index.ts          # Interfaces: User, Category, Vote, Device, AuditLog, Settings, etc.
    ├── services/
    │   ├── ApiService.ts     # HTTP client para backend REST (fetch wrapper)
    │   ├── AuthService.ts    # Autenticação (login participante/admin via API)
    │   └── VoteService.ts    # Registro e consulta de votos via API
    ├── store/
    │   └── authStore.ts      # Zustand store — estado de autenticação global
    ├── utils/
    │   ├── hash.ts           # SHA-256 via Web Crypto API
    │   └── device.ts         # Fingerprint de dispositivo (localStorage)
    └── pages/
        ├── Login.tsx         # Login do participante (nome + data nascimento)
        ├── AdminLogin.tsx    # Login admin (PIN numérico, teclado virtual)
        ├── Categories.tsx    # Lista de categorias para o participante votar
        ├── Vote.tsx          # Tela de votação (selecionar candidato + confirmar)
        ├── Success.tsx       # Confirmação pós-voto (com confete animado)
        ├── Debug.tsx         # Visualizador de tabelas IndexedDB (ferramenta de desenvolvimento)
        └── admin/
            ├── Dashboard.tsx     # Painel com stats, toggle de votação, navegação rápida
            ├── Setup.tsx         # Configuração: importar CSV, categorias, PIN, danger zone (632 linhas)
            ├── Participants.tsx  # CRUD de participantes + elegibilidade por categoria
            ├── Results.tsx       # Rankings por categoria com barras de progresso
            └── Export.tsx        # Download JSON, compartilhamento, QR Code
```

### Modelo de Dados (TypeScript)

Definido em `src/types/index.ts`:

- **User** — `{ id, name, birthDate, isAdmin, deviceId?, createdAt }`
- **Category** — `{ id, name, description?, isActive, votingOpen, maxVotesPerUser, createdAt }`
- **Vote** — `{ id, voterId, votedUserId, categoryId, deviceId, voteHash, votedAt, synced }`
- **CategoryEligibility** — `{ id, categoryId, userId }` — quem pode ser votado em cada categoria
- **Device** — `{ id, fingerprint, platform, registeredAt, lastVoteAt? }`
- **AuditLog** — `{ id, action, userId?, deviceId?, payloadHash, createdAt }`
- **Settings** — `{ id, key, value, createdAt, updatedAt }`

### Roteamento (App.tsx)

| Rota                      | Componente      | Proteção       |
| ------------------------- | --------------- | -------------- |
| `/`                       | RootRedirect    | Redireciona    |
| `/login`                  | Login           | Público        |
| `/admin/login`            | AdminLogin      | Público        |
| `/admin/setup`            | Setup           | **Público** ⚠️ |
| `/debug`                  | Debug           | **Público** ⚠️ |
| `/categorias`             | Categories      | RequireAuth    |
| `/votar/:categoryId`      | Vote            | RequireAuth    |
| `/sucesso`                | Success         | RequireAuth    |
| `/admin/dashboard`        | Dashboard       | RequireAdmin   |
| `/admin/participantes`    | Participants    | RequireAdmin   |
| `/admin/resultados`       | Results         | RequireAdmin   |
| `/admin/exportar`         | Export          | RequireAdmin   |

---

## Padrões & Convenções

### Estilização
- **Design system em CSS puro** definido em `src/index.css`
- Tema dark-first com variáveis CSS: `--bg`, `--fire`, `--green`, `--text`, `--muted`, etc.
- Fontes: Syne (display/títulos) + DM Sans (body)
- Componentes CSS reutilizáveis: `.btn`, `.btn-fire`, `.card`, `.badge`, `.input`, `.nav`, `.progress-bar`
- Animações: `.fade-up`, `.pop-in`, `pulse-fire`
- Estilos inline são usados extensivamente nos componentes para customizações específicas
- `App.css` contém CSS legado do template Vite e **não é utilizado** pela aplicação

### Componentes
- Todos os componentes de página estão em `src/pages/` — **não existe pasta `components/`**
- Cada página é um default export function component
- Não há abstração de componentes reutilizáveis — toda UI é inline nas páginas

### Estado
- **Zustand** (`authStore`) gerencia autenticação global (user, isLoading, error)
- Estado local via `useState` em cada página
- Sessão salva em `sessionStorage` (chave: `campvote_session`)
- Device ID salvo em `localStorage` (chave: `campvote_device_id`)
- PIN admin salvo em `localStorage` (chave: `campvote_admin_pin_hash`)

### Serviços
- `ApiService.ts` — Cliente HTTP genérico que aponta para `VITE_API_URL` (default: `http://localhost:3001/api`)
- `AuthService.ts` — Wrapper de autenticação que chama ApiService e gerencia sessão
- `VoteService.ts` — Wrapper de votação que chama ApiService

### Utilitários
- `hash.ts` — SHA-256 usando Web Crypto API (funciona offline)
- `device.ts` — Gera fingerprint do browser para identificar dispositivos

---

## Estado Atual do Projeto — Problemas Conhecidos

### 🔴 Crítico: Arquivo `src/db/database.ts` ausente

Três páginas importam diretamente `db` de `../db/database` ou `../../db/database`:
- `Debug.tsx` — acessa todas as tabelas Dexie diretamente
- `Participants.tsx` — CRUD de participantes via Dexie diretamente
- `Results.tsx` — lê categorias via Dexie diretamente
- `Export.tsx` — conta registros via Dexie diretamente

**O diretório `src/db/` não existe.** Isso impede a compilação do projeto.

Esse arquivo deveria conter a instância Dexie com o schema das tabelas (users, categories, votes, devices, auditLog, categoryEligibility, settings).

### 🟡 Arquitetura inconsistente: Dexie local vs. API REST

O projeto tem **duas estratégias de acesso a dados que coexistem de forma conflitante**:

1. **Via ApiService** (HTTP REST) — usado por `Login`, `AdminLogin`, `Categories`, `Vote`, `Dashboard`, `Setup`
2. **Via Dexie direto** — usado por `Debug`, `Participants`, `Results`, `Export`

O README descreve o app como "100% offline" usando Dexie/IndexedDB, mas o `ApiService` aponta para um backend HTTP em `localhost:3001`. **Não existe um backend neste repositório.**

> **Decisão necessária**: definir se o app é offline-first (Dexie puro) ou se depende de um backend separado. Atualmente, metade das páginas quebrará em cada cenário.

### 🟡 Rotas desprotegidas

- `/admin/setup` — permite acesso sem autenticação admin (não usa `RequireAdmin`)
- `/debug` — expõe o banco de dados inteiro sem autenticação

### 🟡 Setup navega para rota errada

Em `Setup.tsx` linha 218, o botão "voltar" navega para `/admin/login` em vez de `/admin/dashboard`.

### 🟡 Participants.tsx usa Fragment `<>` incorretamente

Na lista de participantes (linha 144), um fragment `<>` é usado dentro de um `.map()` com `key` no elemento errado — a `key` deveria estar no Fragment, não no div interno. Isso gera warnings no React.

### 🟡 App.css é código morto

O arquivo `App.css` contém CSS do template original do Vite (hero, counter, next-steps) que não é utilizado por nenhum componente da aplicação. Pode ser removido.

### 🟡 QR Code depende de API externa

Em `Export.tsx`, o QR Code é gerado via `api.qrserver.com` — isso **não funciona offline**. O projeto já tem `qrcode` e `react-qrcode-logo` como dependências, mas não os utiliza.

### 🟡 Assets não utilizados

`src/assets/react.svg` e `src/assets/vite.svg` são restos do template Vite.

---

## Regras de Negócio

1. Cada participante vota **uma única vez** por categoria
2. O voto é **secreto** — admin vê apenas contagens agregadas
3. Ninguém pode votar **em si mesmo** (filtragem no frontend)
4. Votos só são aceitos em categorias com `votingOpen === true`
5. Após confirmação, o voto é **imutável**
6. Um mesmo dispositivo não pode registrar dois votos na mesma categoria
7. Cada voto recebe um hash SHA-256 de `voterId + categoryId + deviceId + timestamp`
8. Login do participante: nome completo + data de nascimento (sem senha)
9. Login do admin: PIN numérico (mínimo 4 dígitos)
10. Participantes são importados em massa via CSV (`Nome,DataNascimento`)

---

## Scripts Disponíveis

```bash
npm run dev      # Inicia o servidor Vite dev (localhost:5173)
npm run build    # tsc -b && vite build → gera dist/
npm run lint     # ESLint
npm run preview  # Serve o dist/ localmente
npm run deploy   # gh-pages -d dist
```

---

## Convenções de Código

- **Idioma**: Interface e variáveis em português; nomes de tipos/interfaces em inglês
- **Sem ponto-e-vírgula** no final das linhas (exceto em type definitions)
- **Imports**: React hooks primeiro, depois router, depois ícones, depois stores/services/types
- **Sem barrel exports**: cada módulo exporta diretamente
- **Sem testes**: não existe pasta de testes, test runner, nem configuração de testes
- **Sem i18n**: todo texto é hardcoded em português brasileiro
- **TypeScript strict mode** ativado (`strict: true`, `noUnusedLocals`, `noUnusedParameters`)

---

## Próximos Passos Sugeridos

1. **Resolver a inconsistência Dexie vs. API**: decidir uma única estratégia de dados
2. **Criar `src/db/database.ts`** se for manter Dexie, ou migrar as 4 páginas para usar ApiService
3. **Proteger `/admin/setup` e `/debug`** com RequireAdmin
4. **Refatorar `Setup.tsx`** (632 linhas) — extrair componentes reutilizáveis
5. **Usar `react-qrcode-logo`** ao invés da API externa para QR Code
6. **Remover `App.css`** e assets não utilizados
7. **Adicionar testes** (pelo menos unit tests para serviços e regras de negócio)
8. **Adicionar tratamento de erros global** (Error Boundary)
9. **Configurar `base` no `vite.config.ts`** para GitHub Pages (`/campvote/` em vez de `/`)
