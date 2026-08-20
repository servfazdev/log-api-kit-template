# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start development server (Docker Compose + HMR)
npm run build        # Build for production
npm test             # Run all tests
npm run lint         # ESLint check
npm run format       # Prettier formatting
npm run typecheck    # TypeScript type checking

node ace migration:run      # Run pending migrations
node ace migration:rollback # Rollback last migration batch
node ace db:seed                                                      # Run all seeders
node ace db:seed --files="database/seeders_dev/index.ts"             # Run dev seeders only
node ace db:seed --files="database/seeders_homolog/index.ts"         # Run homolog seeders only
node ace run:triggers       # Execute SQL trigger files in database/trigger/
```

### Generating new entity files

```bash
node ace make:model <Name>
node ace make:migration create_<name>_table
node ace make:controller <Name>Controller
node ace make:service <Name>Service
node ace make:validator <Name>Validator
node ace make:seeder <Name>Seeder
```

`app/models/exemplo.ts`, `app/validators/exemplo_validator.ts`, `app/services/exemplo_service.ts`,
`app/controllers/exemplo_controller.ts`, `start/router/exemplo_router.ts` e
`database/seeders/exemplo_seeder.ts` são a referência viva do padrão MSC completo — copie esses
arquivos como ponto de partida para uma entidade nova. `app/services/exemplo/` (get/filter/order/search/show)
mostra como estruturar `indexPreloads`/`relationSearchFields`/`relationOrderFields` quando a
entidade tiver relações — não são usados pelo `ExemploService` real, que não tem relações.

### Running a single test

```bash
node ace test --files tests/functional/path/to/test.spec.ts
```

## Architecture: MSC Pattern

This is an **AdonisJS v6** API following the **Model-Service-Controller (MSC)** pattern with base classes for each layer. Every new entity should extend these bases.

### Base Classes

**`BaseModel`** (`app/models/base_model.ts`)

- Auto-generates UUID on `@beforeCreate`
- Includes `createdAt`, `updatedAt`, `deletedAt` timestamps
- Supports soft deletes via `adonis-lucid-soft-deletes`

**`BaseService<TModel, TValidator>`** (`app/services/base_service.ts`)

- Provides `index()`, `show()`, `store()`, `update()`, `destroy()` methods
- `index()` handles pagination, filtering, fuzzy search, and sorting from query params
- `indexPreloads` (com suporte a `nested`), `relationSearchFields` e `relationOrderFields` — protected properties para uma entidade estender o comportamento padrão com preloads e busca/ordenação por campos de relações, sem sobrescrever `index()`
- `fireLog()` fires async audit logs (non-blocking) — called automatically on all CRUD operations
- Services inject their model and validator in the constructor

**`BaseController<TService>`** (`app/controllers/base_controller.ts`)

- Delegates to service methods
- Centralizes error handling: `handleZodError()` (422), `handleDuplicateKeyError()` (409), `handleForeignKeyError()` (422), `handleGenericError()` (500)

**`BaseValidator<T>`** (`app/validators/base_validator.ts`)

- Wraps Zod schemas
- `validateCreate(data)` — full schema validation
- `validateUpdate(data)` / `validatePatch(data)` — partial (all fields optional)

**`BasePolicyCustom`** (`app/policies/base_policy.ts`)

- Extends Bouncer's `BasePolicy`
- Subclasses implement `getRoutePath()` and `getEntityName()`
- Checks user permissions against the route path and HTTP method from the auth token context

### Authentication & Authorization Flow

1. All routes under `start/router/` are grouped with `middleware.ensureAuthenticated()`
2. `auth_middleware.ts` validates the JWT, calls `SERVAUTH_URL` to verify permissions, then injects `ctx.user`, `ctx.userPermissions`, and `ctx.userActions` into the request context
3. Controllers call `await bouncer.with(Policy).denies('view'|'create'|'update'|'delete')` — policies check `ctx.userPermissions` against the entity's route path
4. After the actual route handler runs (`await next()`, success or thrown `AppError`), `auth_middleware.ts` fires `AuthService.recordAction(token, { method, url, statusCode })` — **never awaited** in the response path (`.catch(() => {})`), so it can't add latency or fail the request. This is what populates the auth service's application logs with the real outcome status, as opposed to the pre-action JWT/permission check itself, which only authenticates and does not log.
5. Erros de conexão com o banco durante a autenticação (`ECONNREFUSED`, `ECONNRESET`, `ETIMEDOUT`, `EPIPE`, ou classes PostgreSQL `08`/`57P`) são convertidos em `503` em vez de vazarem como `401`.

### Routing Pattern

All routes are under `/api/v1`. Each entity has its own router file in `start/router/`, imported by `start/router/index.ts`.

```typescript
// start/router/exemplo_router.ts
const ExemploController = () => import('#controllers/exemplo_controller')
import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

export default function exemploRouter() {
  router
    .group(() => {
      router.resource('/exemplos', ExemploController).only(['index', 'store', 'show', 'update', 'destroy'])
    })
    .use([middleware.ensureAuthenticated()])
}
```

### Path Aliases

Use these imports (configured in `package.json`):

- `#controllers/*` → `app/controllers/`
- `#services/*` → `app/services/`
- `#models/*` → `app/models/`
- `#validators/*` → `app/validators/`
- `#policies/*` → `app/policies/`
- `#middleware/*` → `app/middleware/`
- `#utils/*` → `app/utils/`

### Error Handling

Use `AppError` from `app/error/app_error.ts` to throw domain errors with a status code and message array (e um `code` opcional para identificar o erro programaticamente). The exception handler in `app/exceptions/handler.ts` catches these and returns JSON automatically.

### Environment Variables

Key variables (see `.env.example`):

- `SECRET_JWT`, `SECRET_REFRESH_TOKEN` — JWT signing secrets
- `SERVAUTH_URL` — External authentication/permissions service
- `APPKEY`, `APPNAME` — Identificação desta app junto ao servauth (enviados como `X-App-Key`/`X-App-Name`)
- `POSTGRES_*` — Database connection settings

### Test Structure

- `tests/unit/` — Unit tests (2s timeout)
- `tests/functional/` — API/integration tests (30s timeout)

## Seeders em 3 camadas

- `database/seeders/` — dados de produção, sempre executados (`node ace db:seed`)
- `database/seeders_dev/` — dados fictícios para desenvolvimento/testes locais; guarda `if (app.inProduction) return`, então nunca roda em produção mesmo se chamado por engano
- `database/seeders_homolog/` — dados de amostra para o ambiente de homologação

Todos os seeders "de negócio" (não os `index.ts` de cada pasta) devem checar `SeedHistory`
(`app/models/seed_history.ts`) antes de inserir dados, para serem idempotentes — ver
`database/seeders/exemplo_seeder.ts`.

## Fuzzy Search

**All search and filter operations in this project use fuzzy search.** This is a non-negotiable standard — never use plain `ILIKE`, `whereILike`, or `toLowerCase().includes()` directly. Always use the utilities from `app/utils/fuzzy_search.ts`.

### PostgreSQL requirements

Migration `1772720300028_setup_fuzzy_search.ts` enables:
- `pg_trgm` extension — `word_similarity()` function
- `unaccent` extension — diacritic stripping
- `unaccent_immutable(text)` function — immutable wrapper needed for indexes

Run `node ace migration:run` on any new environment before using search.

### Utility functions (`#utils/fuzzy_search`)

| Function | Use case |
|---|---|
| `applyFuzzyTerm(builder, columnExpr, term)` | Inside `orWhere/where` callbacks — full fuzzy (ILIKE + word_similarity) |
| `applyAccentFilter(query, columnName, value)` | Precision filters (`applyFilters`) — accent-insensitive ILIKE only, no false positives |
| `normalizeForSearch(str)` | In-memory JS array filtering — mirrors `unaccent_immutable(lower(...))` |
| `applyFuzzyOrderBy(query, columnExpr, term)` | Optional relevance ranking — add after `applySearch` in custom services |

`BaseService.applySearch()` já usa `applyFuzzyTerm` para todas as colunas do próprio model (via
herança, automático para toda entidade) e para `relationSearchFields`. `BaseService.applyFilters()`
usa `applyAccentFilter` como fallback para colunas de texto.

### Patterns to follow

**Search block (free-text, supports multi-word and typos) em services customizados:**
```typescript
import { applyFuzzyTerm } from '#utils/fuzzy_search'

query.where((builder) => {
  builder.orWhere((s) => applyFuzzyTerm(s, 'table.column_name', searchTerm))
  builder.orWhere((s) => applyFuzzyTerm(s, 'other_column', searchTerm))
  // For relations:
  builder.orWhereHas('relation', (q) => applyFuzzyTerm(q, 'name', searchTerm))
})
```

**In-memory array filtering:**
```typescript
import { normalizeForSearch } from '#utils/fuzzy_search'

const term = normalizeForSearch(rawSearchTerm)
const filtered = items.filter(i =>
  normalizeForSearch(i.name ?? '').includes(term)
)
```

### Adding a GIN index (performance on large tables)

When a table exceeds ~100k rows and is frequently searched, add a GIN trigram index in a new migration:

```typescript
// database/migrations/<timestamp>_add_fuzzy_index_<table>.ts
export default class extends BaseSchema {
  disableTransactions = true

  async up() {
    await this.db.rawQuery(`
      CREATE INDEX IF NOT EXISTS idx_<table>_<column>_trgm
      ON <table>
      USING GIN (unaccent_immutable(lower(<column>::text)) gin_trgm_ops)
    `)
  }

  async down() {
    await this.db.rawQuery(`DROP INDEX IF EXISTS idx_<table>_<column>_trgm`)
  }
}
```

The `unaccent_immutable` function is already created by the base migration — just reference it in new indexes.
