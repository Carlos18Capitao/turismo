# SISTUR 

Aplicação web para exploração e gestão de tours: catálogo de produtos, reservas, clientes, financeiro, fornecedores e construtor de viagens com mapas.

## Stack

- **Build:** Vite · React 18 · TypeScript
- **UI:** Tailwind CSS · shadcn/ui (Radix UI) · Lucide
- **Dados e rotas:** TanStack Query · React Router
- **Mapas e geo:** Leaflet · react-leaflet · Turf
- **Formulários e validação:** React Hook Form · Zod
- **Outros:** Recharts · jsPDF · xlsx · Sonner

## Pré-requisitos

- Node.js 18+ (recomendado 20 LTS)
- npm, pnpm ou yarn

## Configuração

Na raiz do projeto, podes criar um ficheiro `.env` (opcional):

| Variável | Descrição |
|----------|-----------|
| `VITE_API_BASE_URL` | URL base da API REST. Por omissão: `http://localhost:3333/api/v1` |
| `VITE_DEMO_AUTO_LOGIN` | Usada no fluxo de autenticação para modo demo (quando definida) |

Variáveis expostas ao cliente devem começar por `VITE_`.

## Desenvolvimento

```bash
npm install
npm run dev
```

O servidor de desenvolvimento usa a porta **8080** (ver `vite.config.ts`).

## Scripts

| Comando              | Descrição                           |
|----------------------|-------------------------------------|
| `npm run dev`        | Servidor de desenvolvimento         |
| `npm run build`      | Build de produção                   |
| `npm run build:dev`  | Build em modo development           |
| `npm run preview`    | Servir localmente o output do build |
| `npm run lint`       | ESLint                              |

## Funcionalidades e rotas

- **`/auth`** — Autenticação
- **`/portal`** — Portal (visitantes)
- **`/`** — Se não estiver autenticado, mostra o portal; caso contrário, a área principal da aplicação
- **`/trip-builder`** — Construtor de viagens

Áreas típicamente protegidas (requerem sessão): produtos, reservas, clientes, financeiro, fornecedores, utilizadores, relatórios, as minhas reservas, avaliações e perfil.

## API

A aplicação consome uma API HTTP. O token de acesso (`access_token`) é enviado no cabeçalho `Authorization: Bearer …` após o login.

Garante que o backend está a correr ou define `VITE_API_BASE_URL` para o endpoint correto.

## Build para produção

```bash
npm run build
```

Os ficheiros estáticos são gerados em `dist/` e podem ser servidos por qualquer hospedeiro de conteúdo estático.

## Licença

Projeto privado (ver `package.json`).
