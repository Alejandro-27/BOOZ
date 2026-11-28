# BOOZ repository instructions

## Project shape

- This is a pnpm/Turborepo monorepo managed by `pnpm-workspace.yaml`.
- `apps/api`: Fastify 5 API in TypeScript. It uses Supabase with the service-role key, Cloudinary uploads, Zod validation, and Pino logging.
- `apps/web`: Next.js 15 App Router site in TypeScript/React 19. It is deployed to Cloudflare Workers through OpenNext.
- `packages/shared`: domain types and Zod schemas exported as `@zapateria/shared`; both applications consume this package.
- `sql/`: ordered Supabase setup scripts. Execute `01_schema.sql`, `02_rls.sql`, then `03_seed.sql` in the Supabase SQL Editor.

The public web site and admin panel use two different API paths: public catalog/configuration routes are unauthenticated, while mutations and the admin product list require a Supabase JWT. The web middleware and the admin layout both protect `/admin/*`; the API also enforces authentication per protected route with `requireAuth`.

## Setup and commands

Use Node.js 22.6+ and pnpm 12. Install from the repository root:

```bash
corepack enable
pnpm install --frozen-lockfile
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

Keep `SUPABASE_SERVICE_ROLE_KEY`, Cloudinary secrets, and the API URL out of browser-visible code. `NEXT_PUBLIC_*` values are embedded in the web build.

Run the whole workspace:

```bash
pnpm dev
pnpm build
pnpm format
pnpm lint
```

Package-specific commands:

```bash
pnpm --filter @zapateria/shared build
pnpm --filter @zapateria/api dev
pnpm --filter @zapateria/api build
pnpm --filter @zapateria/api lint
pnpm --filter @zapateria/web dev
pnpm --filter @zapateria/web build
pnpm --filter @zapateria/web lint
pnpm --filter @zapateria/web preview
pnpm --filter @zapateria/web deploy
```

For API development, the local defaults are `http://localhost:3001` for Fastify and `http://localhost:3000` for Next.js. `/health` is the API readiness endpoint.

There is currently no test runner or test directory, and root `pnpm test` is a placeholder. Do not assume a single-test command exists; add tests and runner configuration when implementing a test suite.

Playwright MCP is configured in `.mcp.json` for browser-based inspection and interaction. Use it only for UI behavior checks that need a real browser; keep API and build validation in the corresponding pnpm commands.

## API architecture

The API follows a route/controller/service/repository split:

```text
Fastify route
  -> controller (HTTP, Zod validation, response shape)
  -> service (business rules)
  -> repository (Supabase/PostgREST)
```

Key files:

- `apps/api/src/app.ts`: Fastify registration, CORS, multipart upload limit, route prefixes, and global error handler.
- `apps/api/src/modules/<feature>/`: controllers, services, repositories, routes, Zod schemas, types, and domain errors.
- `apps/api/src/shared/middleware/errorHandler.ts`: uniform API error responses.
- `apps/api/src/config/database.ts`: authenticated Supabase service client.
- `apps/api/src/modules/auth/auth.middleware.ts`: validates bearer JWTs for protected routes.

API responses used by the web are JSON objects; mutations generally return a domain object and deletes return `204`. Validation errors include a `detalles` array in the API error body.

## Web architecture

- Public App Router pages live under `apps/web/app/(public)`.
- Admin pages live under `apps/web/app/admin`; the login route is public while the rest of `/admin/*` is protected.
- Shared data fetching for public pages belongs in `apps/web/lib/api.ts`.
- Authenticated browser mutations belong in `apps/web/lib/api-admin.ts`. They obtain the Supabase session and add `Authorization: Bearer <access_token>`.
- Supabase browser/server clients are isolated under `apps/web/lib/supabase`.
- `Providers.tsx` supplies TanStack Query and nuqs. Admin data uses React Query; public catalog filters use nuqs URL state.
- Public catalog and configuration calls may be cached/revalidated. Preserve `cache: "no-store"` or explicit revalidation intentionally rather than changing both classes implicitly.

The web uses Cloudinary's custom Next image loader; keep `apps/web/lib/imagenes.ts` and `next.config.ts` in sync when changing image widths or remote-image behavior.

## Shared data conventions

- Money is stored and validated in centavos (integer minor units), not JavaScript floats.
- `sale_price` must be `null` or lower than `price`.
- Product slugs are lowercase with hyphen-separated segments. If API create input omits `slug`, the service generates it from `name`.
- Shared Zod schemas in `packages/shared/src/schema` define create/update behavior: update schemas are partial and have no defaults, preventing omitted fields from being overwritten.
- Supabase JSON fields are `sizes`, `colors`, and `images`; retain their existing JSON shapes and UUID/category relationships.
- `store_config` is a one-row table with `id = 1`.
- Public reads must filter active categories/products; the RLS policies in `sql/02_rls.sql` enforce this for direct Supabase access.

## Code conventions

- Source and comments are primarily Spanish, including identifiers and error messages. Match nearby terminology rather than translating existing names to English.
- Use `import type` for type-only imports.
- API modules compose dependencies explicitly at route construction (repository -> service -> controller). Keep HTTP concerns in controllers, business rules in services, and Supabase queries in repositories.
- Prefer the existing `AppError` hierarchy and Zod error formatting instead of adding ad hoc HTTP error handling.
- Format TypeScript with the repository Prettier settings (`semi`, double quotes, 100-column width).
- ESLint uses `@typescript-eslint/recommended`; unused function parameters must be prefixed with `_`.
- Admin mutations and public API calls have separate helpers; do not use `api-admin.ts` from server-only code or `api.ts` for authenticated mutations.
