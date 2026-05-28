# Sistur — Como o sistema funciona (referência para migração multitenant)

Documento técnico do estado atual do **Sistur** (Tour Explorer Hub): arquitetura, fluxos, modelo de dados, API, frontend e pontos críticos para transformar a plataforma em **multitenant** (várias agências/organizações na mesma instalação, com isolamento de dados).

> **Estado atual:** instância **single-tenant** — uma única organização implícita. O isolamento existente é ao nível de **utilizador** (reservas próprias, roteiros pessoais/partilhados), não ao nível de **tenant/organização**.

---

## 1. Visão geral

O **Sistur** é uma plataforma de gestão turística que cobre:

| Domínio | Descrição |
|---------|-----------|
| **Catálogo** | Produtos/serviços: pacotes, voos, hotéis, atividades, rent-a-car |
| **Reservas** | Motor de reservas com viajantes, extras e pagamento |
| **CRM** | Clientes, interações, feedback |
| **Roteiros** | Trip builder com mapa (Leaflet), itinerário e partilha entre utilizadores |
| **Fornecedores** | Cadastro, contratos, pagamentos |
| **Financeiro** | Transações, faturas, comissões (backend em grande parte stub) |
| **Relatórios** | KPIs, vendas, inventário, export Excel/PDF |
| **Portal público** | Catálogo B2C sem login (`/portal`, `/public/*`) |

**Stack:**

| Camada | Tecnologia |
|--------|------------|
| Frontend | React 18, TypeScript, Vite, React Router, Tailwind, shadcn/ui |
| Backend | AdonisJS 6, TypeScript, Lucid ORM |
| Base de dados | PostgreSQL (UUIDs via `pgcrypto`) |
| Auth | JWT manual (`jsonwebtoken` + `APP_KEY`), RBAC por permissões |
| Mapas | Leaflet, react-leaflet, Turf |
| Geocoding | Proxy backend para Nominatim (OpenStreetMap) |

**Estrutura do repositório:**

```
sistur/
├── src/                 # Frontend React
├── backend/             # API AdonisJS
│   ├── app/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── middleware/
│   │   └── utils/
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   └── start/
│       ├── routes.ts
│       └── kernel.ts
└── docs/
```

---

## 2. Arquitetura de alto nível

```
┌─────────────────────────────────────────────────────────────────┐
│                     Browser (React SPA)                          │
│  Portal (público) │ Área autenticada │ Trip Builder │ Bookings  │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP JSON
                             │ Authorization: Bearer <JWT>
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│              AdonisJS API  —  prefixo /api/v1                    │
│  jwt_auth_middleware → can_middleware (RBAC) → controllers       │
└────────────────────────────┬────────────────────────────────────┘
                             │ Lucid ORM
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                        PostgreSQL                                │
└─────────────────────────────────────────────────────────────────┘
```

**Comunicação frontend ↔ backend:**

- Cliente HTTP central: `src/lib/apiClient.ts` → `apiFetch(path, init)`
- Base URL: `VITE_API_BASE_URL` ou `http://localhost:3333/api/v1`
- Token em `localStorage` (`access_token`)
- Sem header de tenant, org ou workspace

---

## 3. Autenticação e autorização

### 3.1 Fluxo de autenticação

```
Registo (POST /auth/register)
  → Transação DB: cria User + atribui role "client" + cria Customer (userId)
  → Emite JWT

Login (POST /auth/login)
  → Valida email/password (hash Adonis)
  → Emite JWT

Pedidos autenticados
  → Header: Authorization: Bearer <token>
  → jwt_auth_middleware: verifica JWT, carrega User por subject (user.id)
  → can_middleware: verifica permissão da rota
```

### 3.2 JWT (estado atual)

```json
{
  "payload": { "email": "...", "name": "..." },
  "subject": "<user.uuid>",
  "expiresIn": "7d",
  "secret": "APP_KEY (env)"
}
```

**O que NÃO está no token hoje:** `tenant_id`, `organization_id`, roles, permissões.

### 3.3 Perfil e sessão

| Endpoint | Função |
|----------|--------|
| `GET /auth/me` | Perfil, roles, permissions agregadas |
| `PATCH /auth/me` | Atualizar nome, preferências |
| `POST /auth/me/avatar` | Upload avatar → `tmp/uploads/avatars/` |
| `PATCH /auth/change-password` | Alterar password |
| `POST /auth/refresh` | **Não implementado** (501) |
| `POST /auth/forgot-password` | Placeholder |

### 3.4 RBAC — papéis e permissões

**Papéis de sistema** (globais, sem tenant):

| Role | Descrição |
|------|-----------|
| `admin` | Acesso total: inventário, preços, fornecedores, utilizadores, roles, financeiro, relatórios, auditoria |
| `agent` | Operacional: reservas (todas), clientes, inventário (leitura), fornecedores (leitura), relatórios |
| `client` | Portal: reservas próprias, perfil, feedback |

**Permissões** (~26 códigos), exemplos:

`view_dashboard`, `search_bookings`, `create_booking`, `manage_own_bookings`, `manage_all_bookings`, `view_inventory`, `manage_inventory`, `view_prices`, `manage_prices`, `view_customers`, `manage_customers`, `view_suppliers`, `manage_suppliers`, `view_financial`, `manage_financial`, `view_users`, `manage_users`, `manage_roles`, `view_audit_logs`, `view_reports`, `export_reports`, `manage_settings`, ...

Definidas em `backend/database/seeders/rbac_seeder.ts`. Tabelas: `roles`, `permissions`, `role_permissions`, `user_roles`.

**Utilizador admin default (seeder):** `admin@local.test` / `admin123`

### 3.5 Frontend — AuthContext

Ficheiro: `src/contexts/AuthContext.tsx`

- Guarda JWT em `localStorage`
- `isAuthenticated = Boolean(accessToken)`
- Sincroniza com `GET /auth/me` → `me`, `backendPermissions`
- **Dupla fonte de permissões:**
  1. Backend (`me.permissions`) — preferido
  2. Fallback local `ROLE_PERMISSIONS` por `UserRole`
- `RoleSwitcher` no header pode alterar papel **localmente** (demo) — pode divergir do backend
- Rotas protegidas (`ProtectedRoute`) verificam **só token**, não permissões por URL
- Sidebar oculta itens sem permissão (`requiredPermissions`)

---

## 4. Modelo de dados (PostgreSQL)

### 4.1 Diagrama de relações principais

```
users ──┬── user_roles ── roles ── role_permissions ── permissions
        │
        ├── customers (userId opcional — ligação portal ↔ CRM)
        ├── bookings (userId)
        └── trips (createdBy)

products ──┬── product_variants
           ├── seasonal_prices
           ├── promotional_prices
           └── availability_rules

bookings ──┬── booking_travelers
           ├── booking_extras
           └── payments

suppliers ──┬── supplier_contracts (sem modelo Lucid)
            └── supplier_payments

trips (JSONB: route, itinerary, sharedWithUserIds)
```

### 4.2 Tabelas e campos relevantes

| Tabela | Campos-chave | Notas multitenant |
|--------|---------------|-------------------|
| `users` | id (UUID), email (**UNIQUE global**), password_hash, name, avatar, preferences (JSONB) | Precisa `tenant_id` ou membership separada |
| `customers` | id, email (**UNIQUE global**), user_id, segment, preferences | CRM por tenant |
| `products` | id, name, type, price, status, location (JSONB), type_details (JSONB) | Catálogo **global** hoje |
| `bookings` | id, user_id, product_id, product_name (desnormalizado), status, dates, totals | Filtrado por `user_id` se sem `manage_all_bookings` |
| `trips` | id, created_by, visibility, shared_with_user_ids (JSONB), route, itinerary | Partilha entre users da **mesma instância** |
| `suppliers` | id, name, contacts, status | Global |
| `audit_logs` | user_id, action, entity, metadata | Sem writes automáticos nos controllers |
| `campaigns`, `transactions`, `invoices`, `commissions` | Migrations existem; financial controller é stub | Adicionar tenant antes de implementar |

**Convenções:**

- IDs: UUID (`gen_random_uuid()`)
- Timestamps com timezone
- Campos JSONB para dados flexíveis (localização, itinerários, preferências)
- Desnormalização em bookings/trips para histórico e performance

### 4.3 O que NÃO existe (multitenant)

- Sem `tenants`, `organizations`, `workspaces`
- Sem `tenant_id` em qualquer tabela
- Sem middleware de resolução de tenant
- Sem schema por tenant (shared database only)
- Emails únicos **globalmente** em `users` e `customers`

---

## 5. API REST — estrutura completa

**Prefixo:** `/api/v1`  
**Health:** `GET /` → `{ status: 'ok' }`

### 5.1 Rotas públicas (sem JWT)

| Método | Rota | Controller | Descrição |
|--------|------|------------|-----------|
| POST | `/auth/login` | auth | Login |
| POST | `/auth/register` | auth | Registo (user + customer + role client) |
| POST | `/auth/forgot-password` | auth | Placeholder |
| POST | `/auth/refresh` | auth | 501 |
| GET | `/files/avatars/:name` | files | Servir avatares |
| GET | `/public/products` | products | Catálogo ativo para portal |
| GET | `/public/trips` | trips | Roteiros com `visibility = public` |

### 5.2 Rotas autenticadas (JWT + permissões)

Padrão: `middleware.jwt()` + `middleware.can({ permission: '...' })`

#### Auth / perfil
| Método | Rota | Permissão |
|--------|------|-----------|
| GET/PATCH | `/auth/me` | JWT |
| POST | `/auth/me/avatar` | JWT |
| PATCH | `/auth/change-password` | JWT |

#### Utilizadores e RBAC
| Prefixo | Permissões típicas |
|---------|-------------------|
| `/users` | `manage_users` |
| `/roles` | `manage_roles` |
| `/permissions` | `manage_roles` |
| `/audit-logs` | `view_audit_logs` (só leitura) |

#### Inventário
| Prefixo | Permissões |
|---------|------------|
| `/products` | `view_inventory`, `manage_inventory`, `view_prices` |
| `/services` | Alias POST → `manage_inventory` |
| Sub-recursos | `/:id/variants`, `/:id/seasonal-prices`, `/:id/promotional-prices`, `/:id/availability-rules` |

#### CRM e fornecedores
| Prefixo | Permissões |
|---------|------------|
| `/customers` | `view_customers`, `manage_customers` |
| `/suppliers` | `view_suppliers`, `manage_suppliers` |

#### Roteiros (admin)
| Prefixo | Permissões |
|---------|------------|
| `/trips` | `view_dashboard`, `manage_all_bookings` |

#### Área pessoal `/my` (só JWT)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/my/trips` | Roteiros do user (criados ou partilhados) |
| POST | `/my/trips` | Criar roteiro |
| GET/PATCH | `/my/trips/:id` | Ver/editar (só criador edita) |
| GET | `/my/shareable-users` | Pesquisa users para partilha (**todos os users ativos**) |
| GET/POST | `/my/reviews` | Reviews de bookings próprias |

#### Reservas
| Prefixo | Permissões |
|---------|------------|
| `/bookings` | `search_bookings`, `create_booking`, `manage_own_bookings`, `manage_all_bookings` |
| POST | `/bookings/:id/payment` | `manage_all_bookings` |
| POST | `/bookings/:id/cancel` | `manage_own_bookings` |

**Escopo de reservas no controller:**
- Com `manage_all_bookings` → vê todas
- Sem → `WHERE user_id = ctx.user.id`

#### Financeiro e relatórios
| Prefixo | Estado |
|---------|--------|
| `/financial/*` | Stub (listas vazias, create = 501) |
| `/reports/*` | Implementado (KPIs, vendas, export) |

#### Geocoding
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/geocode/search` | Proxy Nominatim (~1 req/s, evita CORS) |

### 5.3 Padrões de resposta

```json
// Sucesso: objeto ou { data: [], meta: { total, page, perPage } }
// Erro:
{
  "code": "VALIDATION_ERROR | FORBIDDEN | NOT_FOUND | INVALID_CREDENTIALS",
  "message": "...",
  "details": {}
}
```

Paginação: query `page`, `perPage` (max 100).

---

## 6. Domínios de negócio — comportamento detalhado

### 6.1 Produtos (catálogo)

**Tipos:** `package`, `flight`, `hotel`, `activity`, `car_rental`

**Campos específicos por tipo** em `type_details` (JSONB).

**Preços:** base + variantes + preços sazonais + promocionais + regras de disponibilidade.

**Portal público:** `GET /public/products` retorna produtos com `status = active`. Sem filtro por utilizador nem tenant.

**Frontend:** `useProducts` (CRUD autenticado), `usePortalProducts` (público).

### 6.2 Reservas

**Fluxo frontend:**
```
Portal ou /bookings → BookingWizard (5 passos)
  → StepPayment → POST /bookings
  → /my-bookings (GET /bookings)
```

**Entidades:** booking, travelers, extras, payment.

**Regras de negócio (frontend):**
- Não reservar próprio roteiro público (`isOwnPublicTrip`)
- Atividades já iniciadas bloqueadas
- Filtros de catálogo: `portalCatalogFilters.ts`

**Persistência real:** `StepPayment.tsx` → API. Hook `useBookings` é maioritariamente estado local.

### 6.3 Roteiros (Trips)

**Modelo Trip:**
- `visibility`: `private` | `shared` | `public`
- `sharedWithUserIds`: array de UUIDs de utilizadores
- `route`: GeoJSON-like (pontos no mapa)
- `itinerary`: array de paragens/atividades por dia
- `createdBy`, `createdByName` (desnormalizado)

**Área `/my/trips`:**
- Lista: criados pelo user OU partilhados com ele
- Edição: só se `createdBy === currentUser.id`
- Auto-save com debounce ~900ms (PATCH)

**Roteiros públicos:**
- `visibility = public` → aparecem em `GET /public/trips`
- Mapeados para produto sintético no portal (`mapPublicTripToPortalProduct`)

**Partilha:** `GET /my/shareable-users` — pesquisa **todos** os users ativos (problema em multitenant).

### 6.4 Clientes (CRM)

- Registo portal cria `User` + `Customer` com `userId`
- Admin pode criar clientes e associar/sincronizar conta
- Interações e feedback por cliente

### 6.5 Geocoding

- Frontend: `src/lib/geocoding.ts` → chama `/geocode/search?q=...`
- Backend: fila serializada, rate limit ~1 req/s para Nominatim
- Usado em: LocationPicker (produtos), TripBuilder (roteiros)

---

## 7. Frontend — estrutura e rotas

### 7.1 Rotas React

| Rota | Página | Acesso |
|------|--------|--------|
| `/auth` | Auth | Público |
| `/portal` | Portal | Público |
| `/` | Portal (não auth) ou Dashboard (auth) | Condicional |
| `/products` | Products | Protegido (token) |
| `/bookings` | Bookings | Protegido |
| `/my-bookings` | MyBookings | Protegido |
| `/trip-builder` | TripBuilder | Protegido |
| `/customers` | Customers | Protegido |
| `/suppliers` | Suppliers | Protegido |
| `/financial` | Financial | Protegido |
| `/users` | Users | Protegido |
| `/reports` | Reports | Protegido |
| `/reviews` | Reviews | Protegido |
| `/profile` | Profile | Protegido |

### 7.2 Padrão de dados no frontend

```
Página → Hook (useState + useEffect)
       → apiFetch ou *Api.ts
       → normalização snake_case ↔ camelCase
       → toast em erro/sucesso
       → fallback para src/data/* (mocks) se API falhar
```

**Integração API por área:**

| Área | Integração backend |
|------|-------------------|
| Auth, produtos, trips, bookings, clientes | **Real** |
| Financeiro, fornecedores, users (roles) | **Misto** (mocks + API parcial) |
| Relatórios | Parcial |

**React Query:** instalado (`QueryClientProvider`) mas **não usado** nos hooks — estado manual.

### 7.3 Ficheiros-chave

| Ficheiro | Função |
|----------|--------|
| `src/App.tsx` | Rotas e providers |
| `src/contexts/AuthContext.tsx` | Auth, permissões |
| `src/lib/apiClient.ts` | HTTP + JWT |
| `src/components/layout/Sidebar.tsx` | RBAC na navegação |
| `src/hooks/useTrips.ts` | Roteiros `/my/trips` |
| `src/hooks/usePortalProducts.ts` | Catálogo público |
| `src/components/bookings/BookingWizard.tsx` | Wizard de reserva |
| `src/components/bookings/steps/StepPayment.tsx` | POST /bookings |
| `src/types/*.ts` | Contratos TypeScript |

---

## 8. Isolamento de dados atual (substitutos de tenant)

| Mecanismo | Onde | Limitação |
|-----------|------|-----------|
| `bookings.user_id` | Controller filtra reservas | Só por user, não por org |
| `trips.created_by` + `visibility` | Área `/my` | Partilha na mesma instância |
| `trips.shared_with_user_ids` | JSONB | Users de qualquer “org” implícita |
| `customers.user_id` | Liga portal ↔ CRM | Sem org |
| RBAC global | Permissões na instância inteira | Sem roles por tenant |
| Produtos/fornecedores globais | Sem filtro | **Data leak** se houver multi-org |

---

## 9. Checklist para migração multitenant

Use esta secção como briefing para o GPT/planeamento.

### 9.1 Decisões de arquitetura (a tomar)

1. **Modelo de tenant:** `organizations` / `tenants` com `slug`, nome, branding?
2. **Estratégia de isolamento:** coluna `tenant_id` (shared DB) vs schema por tenant vs DB por tenant?
3. **Identidade:** um user pode pertencer a **vários** tenants? Como escolher tenant ativo?
4. **Resolução de tenant:** subdomínio (`agencia.sistur.ao`), path (`/t/:slug/portal`), header (`X-Tenant-Id`), ou claim no JWT?
5. **Super-admin:** papel global que gere todos os tenants vs admin só do seu tenant?
6. **RBAC:** permissões globais (template) copiadas por tenant, ou `tenant_id` em `roles`?

### 9.2 Alterações de schema (mínimo)

```sql
-- Exemplo conceitual
CREATE TABLE tenants (
  id UUID PRIMARY KEY,
  slug VARCHAR UNIQUE NOT NULL,
  name VARCHAR NOT NULL,
  settings JSONB,
  created_at TIMESTAMPTZ
);

-- Adicionar tenant_id a:
-- products, customers, bookings, trips, suppliers,
-- campaigns, transactions, invoices, audit_logs, ...

-- Unicidade composta:
-- UNIQUE(tenant_id, email) em users (ou membership table)
```

**Tabelas de membership (recomendado):**

```sql
tenant_users (
  tenant_id, user_id, role_id, status, ...
)
```

Permite mesmo email em tenants diferentes via contas separadas, ou mesmo user em múltiplos tenants.

### 9.3 Backend — alterações obrigatórias

| Componente | Alteração |
|------------|-----------|
| **JWT** | Incluir `tenant_id` (e/ou `tenant_slug`); validar membership |
| **Middleware** | `tenant_middleware`: resolve tenant da request, define `ctx.tenant` |
| **Lucid scopes** | Global scope `where tenant_id = ctx.tenant.id` em todos os modelos de negócio |
| **Controllers** | Remover queries sem tenant; especialmente products, suppliers, shareableUsers |
| **Rotas públicas** | `/public/products?tenant=slug` ou subdomínio |
| **Registo** | Associar user ao tenant correto (convite, slug na URL, domínio) |
| **Seeders** | Admin por tenant + super-admin global |
| **Storage** | Avatares/ficheiros com prefixo `tenants/{id}/` |
| **Relatórios** | Todas as queries com filtro tenant |

### 9.4 Frontend — alterações obrigatórias

| Componente | Alteração |
|------------|-----------|
| `apiClient.ts` | Header `X-Tenant-Id` ou inferir do subdomínio |
| `AuthContext` | `me.tenant`, `me.organizations[]`, tenant ativo |
| **Portal** | Branding por tenant (logo, cores, nome) |
| **Rotas** | `/t/:slug/portal` ou subdomínio |
| **React Query** (se adoptar) | Query keys com `tenantId` |
| **Mocks** | Remover ou namespacing por tenant |
| **shareableUsers** | Só users do mesmo tenant |

### 9.5 Riscos e armadilhas

| Risco | Mitigação |
|-------|-----------|
| Data leak entre tenants | Scope global no ORM + testes de integração |
| Email único global | `tenant_users` ou `UNIQUE(tenant_id, email)` |
| Rotas públicas sem tenant | Obrigar slug/domínio no portal |
| JWT sem tenant | Rejeitar requests autenticadas sem contexto de tenant |
| Partilha de trips cross-tenant | Validar `sharedWithUserIds` ⊆ users do tenant |
| Admin seed global | Separar super-admin de tenant-admin |
| Código stub (financial) | Adicionar `tenant_id` antes de implementar lógica |

### 9.6 Ordem de implementação sugerida

1. Criar tabela `tenants` + `tenant_users`
2. Migration: `tenant_id` nullable → backfill tenant default → NOT NULL
3. Middleware + JWT
4. Scopes Lucid nos modelos
5. Atualizar controllers (products, bookings, trips, customers primeiro)
6. Rotas públicas com tenant
7. Frontend: contexto de tenant + apiClient
8. Portal branding
9. Testes de isolamento
10. Documentação e onboarding por tenant

---

## 10. Variáveis de ambiente

### Backend (`backend/.env`)

| Variável | Uso |
|----------|-----|
| `APP_KEY` | JWT secret + app |
| `DB_*` | PostgreSQL |
| `PORT`, `HOST` | Servidor HTTP |

### Frontend (`.env` na raiz)

| Variável | Uso |
|----------|-----|
| `VITE_API_BASE_URL` | URL da API (default: `http://localhost:3333/api/v1`) |
| `VITE_DEMO_AUTO_LOGIN` | Auto-login demo com admin local |

---

## 11. Comandos de desenvolvimento

```bash
# Frontend (porta 8080)
npm install && npm run dev

# Backend (porta 3333)
cd backend && npm install && node ace serve --hmr

# Migrations
cd backend && node ace migration:run

# Seeders (RBAC + admin)
cd backend && node ace db:seed
```

---

## 12. Documentação relacionada no repositório

| Ficheiro | Conteúdo |
|----------|----------|
| `docs/sistema-sistur-aplicacao-web.md` | Capítulo TCC — visão funcional da aplicação web |
| `docs/modelo-dados-banco-er.md` | Modelo ER da base de dados |
| `docs/REQUISITOS_FUNCIONAIS_TCC.md` | Requisitos funcionais |
| `README.md` | Setup rápido do projeto |

---

## 13. Resumo executivo para o GPT

**O que é:** API monolítica AdonisJS + SPA React para agências de viagem (catálogo, reservas, CRM, roteiros, fornecedores, relatórios).

**Como autentica:** JWT stateless (7 dias), RBAC por código de permissão, 3 roles (admin/agent/client).

**Como isola dados hoje:** Por utilizador (bookings, trips pessoais), não por organização. Catálogo e fornecedores são globais.

**O que falta para multitenant:** Entidade tenant, `tenant_id` transversal, JWT com tenant, middleware de resolução, scopes em todas as queries, rotas públicas com contexto de tenant, RBAC por tenant, frontend com tenant context.

**Prioridade máxima:** Evitar data leak — qualquer query sem `tenant_id` é vulnerabilidade em produção multitenant.

---

*Documento gerado para apoiar planeamento de arquitetura multitenant. Atualizar quando o schema ou a API evoluírem.*
