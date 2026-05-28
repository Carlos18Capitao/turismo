# Modelo de dados do Tour Explorer Hub — tabelas e relacionamentos

Este documento descreve **as 28 tabelas** resultantes das migrações **Lucid/Knex** do backend AdonisJS (`backend/database/migrations/`, **20 ficheiros**), com chaves estrangeiras explícitas e **ligações lógicas** (UUIDs com índice **sem** `REFERENCES` no PostgreSQL). Serve de base para o **DER** e, juntamente com `backend/app/models/`, para o **diagrama de classes** da camada de domínio.

---

## Resumo

| Métrica | Valor |
|--------|-------|
| **Total de tabelas** | **28** |
| **Tabelas só com PK própria (sem FK de saída)** | `roles`, `permissions`, `products`, `suppliers`, `campaigns` |
| **Tabelas de junção (N:N)** | `role_permissions`, `user_roles` |

---

## Legenda para o DER

- **FK explícita**: coluna com `.references(...).inTable(...)` na migração — o PostgreSQL **garante** integridade referencial.
- **Ligação lógica**: coluna que **representa** outra entidade (ex.: `bookings.product_id`), muitas vezes com índice, mas **sem** constraint `FOREIGN KEY` — no DER pode aparecer como associação tracejada ou estereótipo «lógico».
- **`onDelete`**: comportamento ao apagar o registro pai — `CASCADE`, `RESTRICT`, `SET NULL`.

---

## 1. Autenticação, utilizadores internos e autorização

### `users`

- **PK**: `id` (UUID, `gen_random_uuid()`).
- **Campos relevantes**: `email` (único), `name`, `password_hash`, `status`, `phone`, `department`, `last_login_at`, `created_at`, `updated_at`.
- **Migrações posteriores**: `profile` (jsonb, nullable), `preferences` (jsonb, default `{}`), `password_changed_at` (timestamp nullable).
- **Relacionamentos como pai**:
  - **1:N** → `auth_access_tokens` (`onDelete: CASCADE`).
  - **N:N** → `roles` via `user_roles` (`onDelete: CASCADE` em ambos os lados da junção).
  - **1:N** → `audit_logs` (`user_id` nullable, `onDelete: SET NULL`).
  - **1:N** → `trips` (`created_by`, `onDelete: RESTRICT`).
  - **1:N** → `bookings` (`user_id` nullable, `onDelete: SET NULL`).
  - **1:N** → `customers` (`user_id` nullable, `onDelete: RESTRICT`) — ver nota em «Clientes».

### `auth_access_tokens`

- **PK**: `id` (serial/`increments`).
- **FK**: `tokenable_id` → `users.id` (`CASCADE`).
- **Outros**: `type`, `name`, `hash`, `abilities`, timestamps de criação/atualização, `last_used_at`, `expires_at`.

### `roles`

- **PK**: `id` (UUID).
- **Único**: `name`.
- **Campos**: `description`, `color`, `is_system` (boolean, default `true`).
- **Relacionamentos**:
  - **N:N** → `permissions` via `role_permissions`.
  - **N:N** → `users` via `user_roles`.

### `permissions`

- **PK**: `id` (UUID).
- **Único**: `code`.
- **Campos**: `category`, `name`, `description`.
- **Relacionamentos**: **N:N** → `roles` via `role_permissions`.

### `role_permissions` (junção)

- **PK composta**: (`role_id`, `permission_id`).
- **FKs**: `role_id` → `roles.id` (`CASCADE`); `permission_id` → `permissions.id` (`CASCADE`).

### `user_roles` (junção)

- **PK composta**: (`user_id`, `role_id`).
- **FKs**: `user_id` → `users.id` (`CASCADE`); `role_id` → `roles.id` (`CASCADE`).

### `audit_logs`

- **PK**: `id` (UUID).
- **FK**: `user_id` → `users.id` (nullable, `SET NULL`).
- **Outros**: `action`, `module`, `description`, `details` (jsonb), `ip_address`, `user_agent`, `created_at`.

---

## 2. Catálogo de produtos e regras de preço/disponibilidade

### `products`

- **PK**: `id` (UUID).
- **Campos**: `name`, `type`, `description`, `price`, `availability`, `status`, **`supplier` (string — não é FK para `suppliers`)**, `cover_image` (**text** após migração dedicada), `images`/`location`/`inclusions`/`exclusions`/`itinerary` (jsonb), preços de grupo/adulto/criança, blocos jsonb por tipo (`flight_details`, `hotel_details`, etc.), `created_at`, `updated_at`.
- **Relacionamentos como pai (FK explícitas)**:
  - **1:N** → `product_variants`, `seasonal_prices`, `promotional_prices`, `availability_rules` (todos `product_id`, `CASCADE`).
- **Relacionamento lógico**:
  - **1:N** → `bookings` via `bookings.product_id` (sem FK na base).

### `product_variants`

- **PK**: `id` (UUID).
- **FK**: `product_id` → `products.id` (`CASCADE`).

### `seasonal_prices`

- **PK**: `id` (UUID).
- **FK**: `product_id` → `products.id` (`CASCADE`).

### `promotional_prices`

- **PK**: `id` (UUID).
- **FK**: `product_id` → `products.id` (`CASCADE`).

### `availability_rules`

- **PK**: `id` (UUID).
- **FK**: `product_id` → `products.id` (`CASCADE`).

---

## 3. Clientes (CRM)

### `customers`

- **PK**: `id` (UUID).
- **Único**: `email`.
- **FK explícita**: `user_id` → `users.id` (nullable, `onDelete: RESTRICT`) — liga **conta de cliente do portal** ao utilizador interno/Auth quando existir registo associado.
- **Restrição adicional**: índice único **parcial** `customers_user_id_unique` em `user_id` onde `user_id IS NOT NULL` (no máximo um cliente por `user_id` preenchido).
- **Campos**: dados pessoais (`first_name`, `last_name`, etc.), `address`/`preferences` (jsonb), métricas (`total_bookings`, `total_spent`, `average_rating`, `loyalty_points`, `segment`), `created_at`, `last_activity_at`, `notes`.
- **Relacionamentos como pai**:
  - **1:N** → `customer_interactions`, `customer_feedback` (`CASCADE`).
- **Relacionamentos lógicos de saída** (sem FK em `transactions` / `invoices` — ver secção 7).

### `customer_interactions`

- **PK**: `id` (UUID).
- **FK**: `customer_id` → `customers.id` (`CASCADE`).

### `customer_feedback`

- **PK**: `id` (UUID).
- **FK**: `customer_id` → `customers.id` (`CASCADE`).
- **Lógico**: `booking_id` (UUID nullable, indexado) — **sem** FK para `bookings`.

---

## 4. Fornecedores

### `suppliers`

- **PK**: `id` (UUID).
- **Relacionamentos como pai**:
  - **1:N** → `supplier_contracts`, `supplier_payments` (`supplier_id`, `CASCADE`).

### `supplier_contracts`

- **PK**: `id` (UUID).
- **FK**: `supplier_id` → `suppliers.id` (`CASCADE`).
- **Relacionamento como pai**: **1:N** → `supplier_payments` (`contract_id` nullable, `SET NULL`).

### `supplier_payments`

- **PK**: `id` (UUID).
- **FKs**: `supplier_id` → `suppliers.id` (`CASCADE`); `contract_id` → `supplier_contracts.id` (nullable, `SET NULL`).

> **Nota de modelo conceitual**: o campo `products.supplier` é texto; não existe FK `products` → `suppliers`. Para um DER «conceitual» completo pode querer desenhar `Product` — `Supplier` como associação de negócio só na aplicação ou futura normalização.

---

## 5. Reservas e pagamentos por reserva

### `bookings`

- **PK**: `id` (UUID).
- **Únicos**: `booking_number`.
- **FKs explícitas**: `user_id` → `users.id` (nullable, `SET NULL`).
- **Campos espelhados (sem FK)**: `product_id`, `product_name`, `product_type`; `variant_id`, `variant_name` — úteis para histórico mesmo que o produto mude.
- **Relacionamentos como pai (FK)**:
  - **1:N** → `booking_travelers`, `booking_extras`, `payments` (todos `booking_id`, `CASCADE`).
- **Relacionamentos lógicos de entrada**: `customer_feedback.booking_id`; `transactions.booking_id`; `invoices.booking_id`; `commissions.booking_id` — **sem** FK na migração.

### `booking_travelers`

- **PK**: `id` (UUID).
- **FK**: `booking_id` → `bookings.id` (`CASCADE`).

### `booking_extras`

- **PK**: `id` (UUID).
- **FK**: `booking_id` → `bookings.id` (`CASCADE`).

### `payments`

- **PK**: `id` (UUID).
- **FK**: `booking_id` → `bookings.id` (`CASCADE`).
- **Nota**: distinta de `transactions` (finanças globais).

---

## 6. Viagens planeadas (utilizador interno)

### `trips`

- **PK**: `id` (UUID).
- **FK**: `created_by` → `users.id` (`RESTRICT`).
- **Outros**: `created_by_name` (denormalizado), `name`, `description`, `visibility`, `status`, `route`/`itinerary`/`tags` (jsonb), datas, orçamento, `cover_image`, `currency`, `travelers`, etc.

---

## 7. Finanças (lançamentos, faturas, comissões)

### `transactions`

- **PK**: `id` (UUID).
- **Campos**: `type`, `category`, `description`, `amount`, `date`, `reference`, `booking_id` (nullable), `customer_id` (nullable), `notes`, timestamps.
- **Sem FK** para `bookings` ou `customers` — apenas índices.

### `invoices`

- **PK**: `id` (UUID).
- **Único**: `number`.
- **Campos**: `customer_id`, `customer_name` (denormalizado), `booking_id` (nullable), valores, `status`, datas, `notes`, timestamps.
- **Sem FK** para `customers` / `bookings`.
- **Como pai**: **1:N** → `invoice_items` (`CASCADE`).

### `invoice_items`

- **PK**: `id` (UUID).
- **FK**: `invoice_id` → `invoices.id` (`CASCADE`).

### `commissions`

- **PK**: `id` (UUID).
- **Campos**: `agent_id`, `agent_name`, `agent_type`, `booking_id`, valores de comissão, `status`, datas, timestamps.
- **Sem FK** para utilizadores ou `bookings`.

---

## 8. Campanhas de marketing

### `campaigns`

- **PK**: `id` (UUID).
- **Campos**: `name`, `channel`, métricas (`reach`, `conversions`, `cost`, `revenue`), `status`, `start_date`, `end_date` (nullable), timestamps.
- **Sem FK** para outras tabelas no schema atual.

---

## Mapa consolidado de FKs (integridade referencial no PostgreSQL)

| Origem (tabela.coluna) | Destino | onDelete |
|------------------------|---------|----------|
| `auth_access_tokens.tokenable_id` | `users.id` | CASCADE |
| `role_permissions.role_id` | `roles.id` | CASCADE |
| `role_permissions.permission_id` | `permissions.id` | CASCADE |
| `user_roles.user_id` | `users.id` | CASCADE |
| `user_roles.role_id` | `roles.id` | CASCADE |
| `audit_logs.user_id` | `users.id` | SET NULL |
| `customers.user_id` | `users.id` | RESTRICT |
| `product_variants.product_id` | `products.id` | CASCADE |
| `seasonal_prices.product_id` | `products.id` | CASCADE |
| `promotional_prices.product_id` | `products.id` | CASCADE |
| `availability_rules.product_id` | `products.id` | CASCADE |
| `customer_interactions.customer_id` | `customers.id` | CASCADE |
| `customer_feedback.customer_id` | `customers.id` | CASCADE |
| `supplier_contracts.supplier_id` | `suppliers.id` | CASCADE |
| `supplier_payments.supplier_id` | `suppliers.id` | CASCADE |
| `supplier_payments.contract_id` | `supplier_contracts.id` | SET NULL |
| `bookings.user_id` | `users.id` | SET NULL |
| `booking_travelers.booking_id` | `bookings.id` | CASCADE |
| `booking_extras.booking_id` | `bookings.id` | CASCADE |
| `payments.booking_id` | `bookings.id` | CASCADE |
| `trips.created_by` | `users.id` | RESTRICT |
| `invoice_items.invoice_id` | `invoices.id` | CASCADE |

---

## Ligações lógicas (sem FK) — úteis no DER/UML

| Origem | Coluna(s) | Interpretação sugerida |
|--------|-----------|-------------------------|
| `bookings` | `product_id`, `variant_id` | Reserva refere produto/variante (histórico também em `product_name`, `variant_name`). |
| `customer_feedback` | `booking_id` | Feedback opcionalmente associado a uma reserva. |
| `transactions` | `booking_id`, `customer_id` | Lançamento pode referir reserva/cliente. |
| `invoices` | `customer_id`, `booking_id` | Fatura para cliente; reserva opcional. |
| `commissions` | `booking_id`, `agent_id` | Comissão sobre reserva; `agent_id` sem FK a `users`. |
| `products` | `supplier` | Nome/código de fornecedor em texto, não `suppliers.id`. |

---

## Diagrama ER sugerido (Mermaid)

Pode colar o bloco seguinte em editores que suportam Mermaid (GitHub, Notion, etc.). As relações **sem FK** estão comentadas com `%%` para, se quiser, modelá-las como associações tracejadas no desenho manual.

```mermaid
erDiagram
  users ||--o{ auth_access_tokens : "tokenable_id"
  users ||--o{ audit_logs : "user_id SET NULL"
  users ||--o{ trips : "created_by RESTRICT"
  users ||--o{ bookings : "user_id SET NULL"
  users ||--o{ customers : "user_id RESTRICT"
  users ||--o{ user_roles : "N:N"
  roles ||--o{ user_roles : "N:N"
  roles ||--o{ role_permissions : "N:N"
  permissions ||--o{ role_permissions : "N:N"

  products ||--o{ product_variants : "CASCADE"
  products ||--o{ seasonal_prices : "CASCADE"
  products ||--o{ promotional_prices : "CASCADE"
  products ||--o{ availability_rules : "CASCADE"

  customers ||--o{ customer_interactions : "CASCADE"
  customers ||--o{ customer_feedback : "CASCADE"

  suppliers ||--o{ supplier_contracts : "CASCADE"
  suppliers ||--o{ supplier_payments : "CASCADE"
  supplier_contracts ||--o{ supplier_payments : "contract_id SET NULL"

  bookings ||--o{ booking_travelers : "CASCADE"
  bookings ||--o{ booking_extras : "CASCADE"
  bookings ||--o{ payments : "CASCADE"

  invoices ||--o{ invoice_items : "CASCADE"

  %% Lógico (sem FK no schema):
  %% products ||..o{ bookings : "product_id"
  %% bookings ||..o| customer_feedback : "booking_id"
  %% bookings ||..o{ transactions : "booking_id"
  %% customers ||..o{ transactions : "customer_id"
  %% customers ||..o{ invoices : "customer_id"
  %% bookings ||..o{ invoices : "booking_id"
  %% bookings ||..o{ commissions : "booking_id"
```

---

## Diagrama de classes (camada de aplicação — Lucid)

Os ficheiros em `backend/app/models/` **não cobrem as 28 tabelas**. Mapeamento direto **modelo ↔ tabela** quando existe classe:

| Modelo Lucid | Tabela |
|--------------|--------|
| `User` | `users` |
| `Role` | `roles` |
| `Permission` | `permissions` |
| `AuditLog` | `audit_logs` |
| `Product` | `products` |
| `ProductVariant` | `product_variants` |
| `SeasonalPrice` | `seasonal_prices` |
| `PromotionalPrice` | `promotional_prices` |
| `AvailabilityRule` | `availability_rules` |
| `Customer` | `customers` |
| `Booking` | `bookings` |
| `BookingTraveler` | `booking_travelers` |
| `BookingExtra` | `booking_extras` |
| `Payment` | `payments` |
| `Supplier` | `suppliers` |
| `Trip` | `trips` |

`Customer` expõe `belongsTo` → `User` via `userId` / `user`, alinhado com `customers.user_id` na base.

**Tabelas sem modelo dedicado** (para o diagrama de classes pode criar entidades «Repository/DTO» ou classes de domínio futuras):  
`auth_access_tokens`, `role_permissions`, `user_roles`, `customer_interactions`, `customer_feedback`, `supplier_contracts`, `supplier_payments`, `transactions`, `invoices`, `invoice_items`, `commissions`, `campaigns`.

Para **associações em UML** espelhando Lucid, inspecione `belongsTo` / `hasMany` em cada modelo; as FKs das secções anteriores indicam cardinalidade mínima na base (ex.: `Booking` → `User` opcional por `user_id` nullable).

---

## Ficheiros de origem no repositório

- Migrações: `backend/database/migrations/*.ts`
- Modelos ORM: `backend/app/models/*.ts`

Alteração relevante face a versões anteriores deste doc: ligação **`customers.user_id` → `users`** (`RESTRICT` + índice único parcial) na migração `1779000000001_add_user_id_to_customers.ts`.

---

*Documento alinhado com o estado atual das migrações no repositório. Se adicionar migrações novas, atualize contagens e FKs em concordância.*


classDiagram
  direction TB

  %% --- Estereótipo comum (opcional) ---
  class USER {
    <<persistent>>
    +UUID id
    +string email UK
    +string name
    +string password_hash
    +string status
    +jsonb profile
    +timestamps
  }

  class AUTH_ACCESS_TOKEN {
    <<persistent>>
    +serial id
    +UUID tokenable_id FK
    +string hash
    +timestamp expires_at
  }

  class ROLE {
    <<persistent>>
    +UUID id
    +string name UK
    +boolean is_system
  }

  class PERMISSION {
    <<persistent>>
    +UUID id
    +string code UK
    +string category
  }

  class ROLE_PERMISSION {
    <<persistent>>
    +UUID role_id FK
    +UUID permission_id FK
  }

  class USER_ROLE {
    <<persistent>>
    +UUID user_id FK
    +UUID role_id FK
  }

  class AUDIT_LOG {
    <<persistent>>
    +UUID id
    +UUID user_id FK?
    +string action
    +string module
    +jsonb details
  }

  class PRODUCT {
    <<persistent>>
    +UUID id
    +string type
    +decimal price
    +string supplier «texto, não FK»
    +jsonb location
    +timestamps
  }

  class PRODUCT_VARIANT {
    <<persistent>>
    +UUID id
    +UUID product_id FK
  }

  class SEASONAL_PRICE {
    <<persistent>>
    +UUID id
    +UUID product_id FK
  }

  class PROMOTIONAL_PRICE {
    <<persistent>>
    +UUID id
    +UUID product_id FK
  }

  class AVAILABILITY_RULE {
    <<persistent>>
    +UUID id
    +UUID product_id FK
  }

  class CUSTOMER {
    <<persistent>>
    +UUID id
    +UUID user_id FK?
    +string email UK
    +jsonb preferences
  }

  class CUSTOMER_INTERACTION {
    <<persistent>>
    +UUID id
    +UUID customer_id FK
  }

  class CUSTOMER_FEEDBACK {
    <<persistent>>
    +UUID id
    +UUID customer_id FK
    +UUID booking_id «lógico»
  }

  class SUPPLIER {
    <<persistent>>
    +UUID id
  }

  class SUPPLIER_CONTRACT {
    <<persistent>>
    +UUID id
    +UUID supplier_id FK
  }

  class SUPPLIER_PAYMENT {
    <<persistent>>
    +UUID id
    +UUID supplier_id FK
    +UUID contract_id FK?
  }

  class BOOKING {
    <<persistent>>
    +UUID id
    +string booking_number UK
    +UUID user_id FK?
    +UUID product_id «lógico»
    +UUID variant_id «lógico»
  }

  class BOOKING_TRAVELER {
    <<persistent>>
    +UUID id
    +UUID booking_id FK
  }

  class BOOKING_EXTRA {
    <<persistent>>
    +UUID id
    +UUID booking_id FK
  }

  class PAYMENT {
    <<persistent>>
    +UUID id
    +UUID booking_id FK
  }

  class TRIP {
    <<persistent>>
    +UUID id
    +UUID created_by FK
    +jsonb itinerary
  }

  class TRANSACTION {
    <<persistent>>
    +UUID id
    +UUID booking_id «lógico»
    +UUID customer_id «lógico»
    +decimal amount
  }

  class INVOICE {
    <<persistent>>
    +UUID id
    +string number UK
    +UUID customer_id «lógico»
    +UUID booking_id «lógico»
  }

  class INVOICE_ITEM {
    <<persistent>>
    +UUID id
    +UUID invoice_id FK
  }

  class COMMISSION {
    <<persistent>>
    +UUID id
    +UUID booking_id «lógico»
    +UUID agent_id «lógico, sem FK»
  }

  class CAMPAIGN {
    <<persistent>>
    +UUID id
    +string name
  }

  %% --- Relações com FK explícita ---
  USER "1" --> "*" AUTH_ACCESS_TOKEN : tokenable
  USER "1" --> "*" AUDIT_LOG : opcional
  USER "1" --> "*" USER_ROLE
  ROLE "1" --> "*" USER_ROLE
  ROLE "1" --> "*" ROLE_PERMISSION
  PERMISSION "1" --> "*" ROLE_PERMISSION

  PRODUCT "1" --> "*" PRODUCT_VARIANT
  PRODUCT "1" --> "*" SEASONAL_PRICE
  PRODUCT "1" --> "*" PROMOTIONAL_PRICE
  PRODUCT "1" --> "*" AVAILABILITY_RULE

  USER "1" --> "0..1" CUSTOMER : user_id RESTRICT
  CUSTOMER "1" --> "*" CUSTOMER_INTERACTION
  CUSTOMER "1" --> "*" CUSTOMER_FEEDBACK

  SUPPLIER "1" --> "*" SUPPLIER_CONTRACT
  SUPPLIER "1" --> "*" SUPPLIER_PAYMENT
  SUPPLIER_CONTRACT "1" --> "0..*" SUPPLIER_PAYMENT : contract_id

  USER "1" --> "*" BOOKING : opcional
  BOOKING "1" --> "*" BOOKING_TRAVELER
  BOOKING "1" --> "*" BOOKING_EXTRA
  BOOKING "1" --> "*" PAYMENT

  USER "1" --> "*" TRIP : created_by RESTRICT

  INVOICE "1" --> "*" INVOICE_ITEM

  %% --- Relações apenas lógicas (sem FK na BD) ---
  PRODUCT "..>" BOOKING : product_id / variant_id
  BOOKING "..>" CUSTOMER_FEEDBACK : booking_id
  BOOKING "..>" TRANSACTION : booking_id
  CUSTOMER "..>" TRANSACTION : customer_id
  CUSTOMER "..>" INVOICE : customer_id
  BOOKING "..>" INVOICE : booking_id
  BOOKING "..>" COMMISSION : booking_id
  SUPPLIER "..>" PRODUCT : supplier (texto)
