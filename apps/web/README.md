# Carta Web

De Mansion Desk uses Carta for the dashboard, boarding house operations, and account settings.
Run `pnpm setup:local` from the repository root, then edit `apps/web/.env`.
Check readiness with `pnpm module:preflight -- --needs web,browser`.
Change `WEB_PORT` and `VITE_API_URL` only in `apps/web/.env`; the sample values
in `.env.example` are templates. The API port and URLs live in `apps/api/.env`.

The current web and resource architecture is documented in
[`docs/architecture/web-application-architecture.md`](../../docs/architecture/web-application-architecture.md).
The approved Loom resource contract is in
[`docs/resource_system_overhaul/ARCHITECTURE.md`](../../docs/resource_system_overhaul/ARCHITECTURE.md).
Declare shared `fields` and operations in one `defineResource` object.
Pass the object to the view with `:resource`.

## Tech Stack

- Vue 3 (`script setup`, async components)
- Vite
- TypeScript
- Vue Router (HTML5 history)
- Pinia
- Tailwind CSS with the Vite plugin
- Vitest + Vue Test Utils
- Oxlint + ESLint fallback + Oxfmt

## Static hosting

The app is fully static and client-side, but it uses HTML5 history, so the host
must serve `index.html` for any unknown path (SPA fallback). Vite's dev server
and `vite preview` do this by default; on other hosts configure the equivalent
rewrite (for example `try_files $uri /index.html;` on nginx).

Legacy `/#/path` URLs are normalized to their history-mode equivalent on boot,
and legacy roles query-state URLs (`?roles_view=...`) redirect to the matching
route.

## API routing

Browser API requests use the current origin and the `/api` prefix. The shared
transport in `src/framework/api/client.ts` applies the prefix to OpenAPI requests.
Do not add the prefix to each route or send API calls with a separate `fetch`.
Direct uploads still use the signed storage URL.

On the [live server](../../deploy/README.md), Nginx forwards `/api/` requests
to the local API and serves the static web build. The API entry point adds
the prefix to routes that need it. Auth routes already have this prefix.

During development, `VITE_API_URL` selects the API server for the Vite proxy.
Browser requests still use `/api`.

## Requirements

- Node.js 24+
- pnpm at the monorepo root

## Getting Started

From the monorepo root:

```sh
pnpm dev
```

Or run the web app directly from `apps/web` with the package scripts defined in this package.

## Available Scripts

- `dev` - start Vite dev server
- `build` - sync the API contract, run the type check, and build for production
- `build-only` - sync the API contract and build the Vite bundle
- `preview` - preview production build with the port from `apps/web/.env`
- `test` - sync the API contract and run unit tests with Vitest
- `test:unit` - same as `test`
- `api:sync` - generate client types and runtime schemas from OpenAPI
- `type-check` - sync the API contract, generate file-route types, and run `vue-tsc`
- `lint` - run Oxlint, the ESLint fallback, and Oxfmt
- `format:check` - check formatting with Oxfmt

## API contract

Set `source` in `carta.api.json` to an OpenAPI 3.1 JSON document. Use a path
relative to `apps/web` or an HTTP(S) URL. Set `CARTA_OPENAPI_SOURCE` to override
it for a command. The default source is `../api/.carta/openapi.json`. The sync
command builds the default contract if the API package is present and the file
is missing. Vite reads the contract at startup and watches local sources in
development. Remote sources refresh when a command starts. See the
[Carta HTTP wire protocol](../../docs/architecture/carta-wire-protocol.md) to
pair this app with a different backend.

## Environment variables

- `WEB_PORT` sets the local web port.
- `VITE_API_URL` sets the Vite proxy target for development and preview.
- `VITE_GEOAPIFY_API_KEY` enables location search on the map.
