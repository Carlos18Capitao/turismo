# Design: Clientes CRM com conta `client` e segregação na Gestão de Utilizadores

**Data:** 2026-05-11  
**Estado:** Aprovado pelo produto

## Contexto

- A Gestão de Clientes usa a entidade `customers` (CRM).
- O login usa `users` com roles (`client`, `agent`, `admin`).
- Hoje não há ligação entre `customers` e `users`; a Gestão de Utilizadores pode atribuir qualquer role, incluindo `client`.

## Objetivos

1. **Gestão de Clientes:** cada cliente registado neste módulo tem conta de login (`User` com role `client`), com password definida na criação e alterável depois.
2. **Gestão de Utilizadores:** não criar nem atribuir o role `client` pelos endpoints/UI de gestão de utilizadores internos (staff).
3. **CRM preservado:** manter campos e fluxos de CRM na ficha `customers`, ligada à conta `users`.

## Modelo de dados

- Nova coluna `customers.user_id` (UUID, nullable para dados legados), FK para `users.id`.
- **Constraint:** `UNIQUE(user_id)` onde `user_id IS NOT NULL` — Postgres permite múltiplos NULL; cada utilizador liga no máximo a uma ficha CRM.
- Semântica: linhas antigas sem `user_id` são “CRM sem login”; ao gravar password (ou fluxo explícito), cria-se o `User` e preenche-se `user_id`.

## Regras de negócio

### Criação (Gestão de Clientes)

- Campos CRM obrigatórios mantêm-se (`firstName`, `lastName`, `email`, `phone`, …).
- **Password obrigatória** para **novos** clientes (validação alinhada ao auth: mínimo 6 caracteres).
- Transacção: criar `User` (nome = `firstName + ' ' + lastName`, email, phone, hash password, `passwordChangedAt`), sincronizar role `client`, criar `Customer` com `user_id`.

### Atualização

- Sincronizar `User.name`, `User.email`, `User.phone` quando alterados na ficha (validar unicidade de email em `users` e `customers`).
- **Nova password (opcional):** se enviada e não vazia, actualizar `password_hash` e `password_changed_at`.
- Se `user_id` é `NULL` e é enviada uma password válida, criar `User` + role `client` e ligar.

### Eliminação

- Ao eliminar um `Customer` com `user_id`, eliminar também o `User` associado (para não deixar contas órfãs só com CRM removido). Ordem: apagar dependências conforme FKs (tipicamente `customer` primeiro, depois `user`).

### Gestão de Utilizadores (staff)

- **`users_controller.store` / `update`:** rejeitar (422) se o conjunto final de roles incluir o role `client` (detectado pelo nome `client` após resolver IDs/nomes).
- O registo público (`auth/register`) mantém-se autorizado a criar utilizadores `client`.
- **Lista UI:** não mostrar utilizadores cuja **única** role é `client` (contas só de portal / só cliente), para não duplicar com a Gestão de Clientes. Utilizadores com mais do que uma role (caso raro) continuam visíveis.

## Frontend

- **CustomerFormDialog:** password + confirmação na criação; na edição, secção opcional “Nova password”. Estado visual na lista/detalhe se há login (`userId`).
- **UserFormDialog / lista:** excluir role `client` do selector; filtrar lista conforme regra acima; mensagem amigável em erro 422.

## Testes (backend)

- Testes funcionais: criação de cliente com JWT admin + `manage_customers` → `User` com role `client` + `Customer.user_id`.
- Tentativa de `POST/PATCH /users` com role `client` → 422.
- Opcional: alteração de password via PATCH cliente.

## Fora de âmbito (YAGNI)

- Terceiro ecrã para “contas portal sem ficha CRM”.
- Fluxo de convite por email.
