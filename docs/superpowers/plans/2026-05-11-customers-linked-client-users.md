# Customers CRM + User `client` — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` (or `subagent-driven-development`) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ligar fichas `customers` a `users` com role `client`, password obrigatória na criação na Gestão de Clientes e bloqueio do role `client` na Gestão de Utilizadores (API + UI).

**Architecture:** FK `customers.user_id` → `users.id` com índice único parcial; criação/updates transaccionais no `customers_controller`; guardas em `users_controller`; testes Japa com admin seeded; frontend com campos de password e filtros de roles/lista.

**Tech stack:** AdonisJS 6 + Lucid, Postgres, React + TS (frontend existente), Japa.

---

### Task 1: Migração `user_id` em `customers`

**Files:**
- Create: `backend/database/migrations/1779000000001_add_user_id_to_customers.ts`

- [ ] **Step 1: Adicionar coluna e índice único parcial**

```typescript
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'customers'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.uuid('user_id').nullable().references('id').inTable('users').onDelete('RESTRICT')
    })
    this.defer(async (db) => {
      await db.rawQuery(`
        CREATE UNIQUE INDEX customers_user_id_unique
        ON customers (user_id)
        WHERE user_id IS NOT NULL
      `)
    })
  }

  async down() {
    this.defer(async (db) => {
      await db.rawQuery(`DROP INDEX IF EXISTS customers_user_id_unique`)
    })
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('user_id')
    })
  }
}
```

- [ ] **Step 2: Migrar localmente**

Run: `cd backend && node ace migration:run`  
Expected: migração aplicada sem erros.

- [ ] **Step 3: Commit**

```bash
git add backend/database/migrations/1779000000001_add_user_id_to_customers.ts
git commit -m "feat(db): add customers.user_id FK to users"
```

---

### Task 2: Modelo `Customer` com `userId`

**Files:**
- Modify: `backend/app/models/customer.ts`

- [ ] **Step 1: Declarar relação e coluna**

Após as colunas existentes, adicionar:

```typescript
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { belongsTo } from '@adonisjs/lucid/orm'
import User from '#models/user'

// dentro da classe Customer:
@column()
declare userId: string | null

@belongsTo(() => User)
declare user: BelongsTo<typeof User>
```

(Garantir imports ordenados como no resto do projecto.)

- [ ] **Step 2: Commit**

```bash
git add backend/app/models/customer.ts
git commit -m "feat(models): link Customer to User via userId"
```

---

### Task 3: Lógica transactional em `customers_controller`

**Files:**
- Modify: `backend/app/controllers/customers_controller.ts`

- [ ] **Step 1: Imports e helpers privados**

Imports necessários: `db` de `@adonisjs/lucid/services/db`, `hash` de `@adonisjs/core/services/hash`, `DateTime` (já existe), `User`, `Role`.

Funções auxiliares no topo do ficheiro (após `coerceDateOnly`):

```typescript
const MIN_PASSWORD_LEN = 6

function fullName(first: string, last: string) {
  return `${first} ${last}`.trim()
}

function validatePassword(pw: unknown): string | null {
  if (pw === undefined || pw === null) return null
  const s = String(pw)
  if (!s.length) return null
  if (s.length < MIN_PASSWORD_LEN) return null
  return s
}
```

- [ ] **Step 2: `store` — password obrigatória + transação**

Substituir o corpo de `store` para:

1. Ler `password` do request com `request.input('password')`.
2. Validar password com `validatePassword`; se `null`, retornar 422 com mensagem clara (password obrigatória, mínimo 6 caracteres).
3. Normalizar email como já está.
4. Verificar email livre em `Customer` e em `User` (where email).
5. `await db.transaction(async (trx) => { ... })`:
   - Resolver role: `const clientRole = await Role.query({ client: trx }).where('name', 'client').first()` — se não existir, usar mesma lógica que `auth_controller.register` (`firstOrCreate` com client trx).
   - `User.create({ email, name: fullName(firstName, lastName), phone: String(payload.phone), passwordHash: await hash.make(passwordStr), status: 'active', passwordChangedAt: DateTime.now(), department: null }, { client: trx })`
   - `await user.related('roles').attach([clientRole.id], trx)` — verificar API attach no Lucid 6 com trx (usar documentação do projeto; se attach não aceitar trx, usar sync com query dentro da transaction).
   - `Customer.create({ ...payload fields..., userId: user.id }, { client: trx })`
6. Retornar `created` customer com `await customer.refresh()` se necessário.

**Nota:** Confirmar assinatura `attach`/`sync` com client trx no código existente do Adonis do repo (bookings usa `createMany` com `{ client: trx }`).

- [ ] **Step 3: `update` — sync User + password opcional + provisionar conta**

1. Carregar customer; se não existe → 404.
2. Ler `password` opcional; se presente e não vazio, validar com mesma regra.
3. Se customer tem `userId`:
   - Carregar `User` dentro de transação ou fora.
   - Se email mudou, verificar conflito em `users` (outro id).
   - Atualizar `user.name`, `user.email`, `user.phone` conforme payload CRM.
   - Se password válida: `user.passwordHash = await hash.make(...)`, `user.passwordChangedAt = DateTime.now()`.
4. Se **não** tem `userId` e há password válida:
   - Mesma transação que cria User + attach client role + `customer.userId = user.id`.
5. Actualizar campos CRM no customer como hoje; `save()` dentro da mesma transação quando aplicável.

- [ ] **Step 4: `destroy` — remover User ligado**

Depois de carregar o customer:
1. Guardar `uid = customer.userId`.
2. `await customer.delete()`.
3. Se `uid`, `await User.query().where('id', uid).delete()` (ou find + delete).

Tratar ordem se FK RESTRICT exigir — já apagamos customer primeiro.

- [ ] **Step 5: Commit**

```bash
git add backend/app/controllers/customers_controller.ts
git commit -m "feat(customers): create linked client users with password"
```

---

### Task 4: Bloquear role `client` em `users_controller`

**Files:**
- Modify: `backend/app/controllers/users_controller.ts`

- [ ] **Step 1: Helper `rolesIncludeClient`**

Após imports, função async que recebe lista de `Role` e devolve `boolean` se algum `name === 'client'`.

- [ ] **Step 2: Em `store`, antes de `sync`**

Resolver roles tal como hoje (`Role.query().whereIn(...)`). Se lista vazia e não há roles no payload, manter comportamento actual. Se lista não vazia e inclui `client`, retornar 422:

```typescript
return response.unprocessableEntity({
  code: 'INVALID_ROLE',
  message: 'Staff users cannot be assigned the client role; use Customer Management.',
})
```

- [ ] **Step 3: Em `update`, só quando há mudança de roles**

Se `roleId` / `roleIds` / `roleNames` foram enviados e resolvem para roles que incluem `client`, mesma resposta 422.

- [ ] **Step 4: Ao actualizar password por PATCH `/users`, definir `passwordChangedAt`**

Onde já existe:

```typescript
if (password !== undefined && password !== null && String(password).length) {
  user.passwordHash = await hash.make(String(password))
}
```

Adicionar:

```typescript
user.passwordChangedAt = DateTime.now()
```

(com import `DateTime` de `luxon`).

- [ ] **Step 5: Commit**

```bash
git add backend/app/controllers/users_controller.ts
git commit -m "fix(users): reject client role for staff endpoints; track password changes"
```

---

### Task 5: Testes funcionais — clientes + utilizadores

**Files:**
- Create: `backend/tests/functional/customers_client_users.spec.ts`

- [ ] **Step 1: Teste criar cliente com conta**

```typescript
import { test } from '@japa/runner'

test.group('customers client users', () => {
  test('POST /customers creates user with client role when admin sends password', async ({ client, assert }) => {
    const login = await client.post('/api/v1/auth/login').json({
      email: 'admin@local.test',
      password: 'admin123',
    })
    login.assertStatus(200)
    const token = login.body().access_token as string

    const email = `crm-${Date.now()}@local.test`
    const password = 'secret12'

    const res = await client
      .post('/api/v1/customers')
      .header('authorization', `Bearer ${token}`)
      .json({
        firstName: 'Ana',
        lastName: 'Teste',
        email,
        phone: '+351910000000',
        password,
      })

    res.assertStatus(201)
    const body = res.body()
    assert.exists(body.id)
    assert.exists(body.userId)

    const loginClient = await client.post('/api/v1/auth/login').json({ email, password })
    loginClient.assertStatus(200)
  })

  test('POST /users rejects client role for staff', async ({ client }) => {
    const login = await client.post('/api/v1/auth/login').json({
      email: 'admin@local.test',
      password: 'admin123',
    })
    login.assertStatus(200)
    const token = login.body().access_token as string

    const rolesRes = await client.get('/api/v1/roles').header('authorization', `Bearer ${token}`)
    rolesRes.assertStatus(200)
    const roles = rolesRes.body().data as Array<{ id: string; name: string }>
    const clientRole = roles.find((r) => r.name === 'client')
    if (!clientRole) throw new Error('seed missing client role')

    const res = await client
      .post('/api/v1/users')
      .header('authorization', `Bearer ${token}`)
      .json({
        name: 'No Client',
        email: `staff-${Date.now()}@local.test`,
        roleId: clientRole.id,
      })

    res.assertStatus(422)
  })
})
```

Ajustar `rolesRes.body()` se a API paginar de forma diferente — inspeccionar `roles_controller.index` e alinhar (`data` vs raiz).

- [ ] **Step 2: Executar testes**

Run: `cd backend && node ace test functional`  
Expected: novos testes + existentes passam.

- [ ] **Step 3: Commit**

```bash
git add backend/tests/functional/customers_client_users.spec.ts
git commit -m "test(functional): customer creation links client user; staff cannot assign client"
```

---

### Task 6: Tipos e API frontend — clientes

**Files:**
- Modify: `src/types/customer.ts`
- Modify: `src/services/customersApi.ts`
- Modify: `src/hooks/useCustomers.ts`

- [ ] **Step 1: Estender `Customer`**

```typescript
userId?: string | null;
hasPortalLogin?: boolean; // opcional derivado no normalize
```

- [ ] **Step 2: `normalizeCustomer`**

Mapear `raw.userId` e opcionalmente `hasPortalLogin: Boolean(raw.userId)`.

- [ ] **Step 3: `createCustomer` / `updateCustomer`**

Aceitar no body JSON campos extras:

```typescript
password?: string;
```

(apenas enviados quando preenchidos no formulário.)

- [ ] **Step 4: `useCustomers`**

`addCustomer` deve aceitar tipo que inclua `password` opcional no payload enviado ao API (pode ser intersecção com `Partial<Customer>` + `{ password?: string }`).

- [ ] **Step 5: Commit**

```bash
git add src/types/customer.ts src/services/customersApi.ts src/hooks/useCustomers.ts
git commit -m "feat(customers): expose userId and password payloads to API"
```

---

### Task 7: Formulário de cliente — password

**Files:**
- Modify: `src/components/customers/CustomerFormDialog.tsx`
- Modify: `src/pages/Customers.tsx` (se precisar de ajustar tipo em `handleSaveCustomer`)

- [ ] **Step 1: Estado local para passwords**

- Criação: campos `password` e `confirmPassword` (não persistidos em `Customer`), validação client-side (mínimo 6, coincidem).
- Edição: secção opcional “Nova password” + confirmação; só enviar se preenchido.

- [ ] **Step 2: Merge no `onSave`**

Construir objecto passado a `onSave` como spread de `formData` + `password` quando aplicável.

- [ ] **Step 3: Commit**

```bash
git add src/components/customers/CustomerFormDialog.tsx src/pages/Customers.tsx
git commit -m "feat(customers): password fields for portal login"
```

---

### Task 8: Indicador visual opcional

**Files:**
- Modify: `src/components/customers/CustomerCard.tsx` (se existir badge simples)

- [ ] **Step 1:** Mostrar pequeno estado “Com login” quando `customer.userId` truthy.

- [ ] **Step 2: Commit**

```bash
git add src/components/customers/CustomerCard.tsx
git commit -m "ui(customers): show portal login badge when linked"
```

---

### Task 9: Gestão de Utilizadores — filtrar role e lista

**Files:**
- Modify: `src/types/user.ts` — adicionar opcional `roleNames?: string[]`
- Modify: `src/services/usersApi.ts` — `normalizeUser` preenche `roleNames` a partir de `raw.roles`
- Modify: `src/components/users/UserFormDialog.tsx` — `roles.filter((r) => r.name.toLowerCase() !== 'client')`
- Modify: `src/pages/Users.tsx` — usar lista filtrada: excluir onde `roleNames?.length === 1 && roleNames[0] === 'client'`

- [ ] **Step 1: Implementar filtro e exclusão do dropdown**

- [ ] **Step 2: Commit**

```bash
git add src/types/user.ts src/services/usersApi.ts src/components/users/UserFormDialog.tsx src/pages/Users.tsx
git commit -m "feat(users): hide client-only accounts and role from staff UI"
```

---

## Self-review (spec ↔ plan)

| Requisito do spec | Task |
|-------------------|------|
| FK `user_id` + único parcial | Task 1 |
| Modelo + serialização | Task 2 |
| Criação/update/destroy + password | Task 3 |
| Bloqueio role client em `/users` | Task 4 |
| Testes regressão crítica | Task 5 |
| Frontend CRM password + tipos | Tasks 6–8 |
| UI staff sem client | Task 9 |

---

## Execution handoff

**Plan complete and saved to `docs/superpowers/plans/2026-05-11-customers-linked-client-users.md`.**

**1. Subagent-Driven (recommended)** — um subagente por task, revisão entre tasks.

**2. Inline Execution** — executar nesta sessão com `executing-plans`, checkpoints entre tasks.

**Qual opção preferes para a implementação?** Depois de escolheres e aprovares **explicitamente** que posso alterar código, avanço com `executing-plans` (ou indicas subagents).
