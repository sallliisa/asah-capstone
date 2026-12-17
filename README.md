# De Mansion Desk

De Mansion Desk is a web app built for the owner of Kos De Mansion, with an occupant view for reporting room issues. Before this app, the owner recorded payments in a manual book and tracked monthly rent, four-month air-conditioner servicing, and tax deadlines from memory. The app tracks rooms and tenants, recurring work, settled payments, and receipts. The owner can review the dashboard, receive reminders, and ask the chatbot about records and operating procedures.

This is Asah 2026 capstone project A26-CS299. Use sample records for the demo.

| Resource | What it covers |
| --- | --- |
| [App](https://capstone.southneuhof.tech) | Hosted application |
| [Project plan](Project%20Plan%20-%20A26-CS299.md) | Business scope, team, schedule, and acceptance criteria |
| [Project brief](docs/capstone/project-brief.md) | Business need, product, and demo plan |
| [Owner guide](docs/capstone/panduan-pemilik.pdf) | Instructions in Indonesian |
| [Low-fi mockup](docs/capstone/mockup-lowfi.pdf) | Initial screen layout mockup |
| [Presentation slides](docs/capstone/presentasi-capstone.pdf) | Business need, workflow, architecture, and evaluation |
| [Captioned demo](docs/capstone/demo-capstone.webm) | Dashboard, occupant reports, and API reference with sample data |
| [Workstream status](plans/capstone-workstreams.md) | Implementation, verification evidence, and open checks |
| [Verification record](docs/capstone/verification.md) | Local checks and the owner trial |
| [Interactive API reference](apps/api/README.md#explore-the-api) | How to open the reference and run a request |
| [API schema](https://capstone.southneuhof.tech/api/openapi.json) | Published OpenAPI contract |
| [Database migrations](apps/api/drizzle) | PostgreSQL schema and changes |
| [Operational analysis](analysis/README.md) | Synthetic records, notebook, and findings |
| [Model documentation](services/models/README.md) | Dataset, evaluation, serving, and model cards |
| [AI model artifacts (Google Drive)](https://drive.google.com/drive/folders/1IgDBstorQ6hlxoqpbwCmxwocTbK7lida?usp=sharing) | Downloadable trained tenant priority and intent classifier models |
| [Deployment runbook](deploy/README.md) | Local systemd services, Nginx, and Cloudflare Tunnel |

Tenant grades set a review order for related activity and payment records. Grade A means Routine, B means Check soon, and C means Check first. The app shows insufficient data separately. The model evaluation uses synthetic records. See the [tenant model card](services/models/model-card.md) for the measured limits.

## Quickstart

Install Node.js 24 or newer, Git, and PostgreSQL. Use the pnpm version in
[package.json](package.json). Start S3-compatible storage for asset flows.

Run `pnpm install` from the workspace root.

### Configure local services

```sh
pnpm setup:local
```

This command creates missing files from templates. Set the values for your
local services before running preflight.

| File | Settings |
|---|---|
| `apps/api/.env` | API port and origin, database, Better Auth, administrator, storage |
| `apps/web/.env` | Web port and local API proxy target |
| `apps/api/.env.test` | Isolated Vitest database |
| `apps/api/.env.e2e` | Isolated E2E database and storage overrides |

```sh
pnpm module:preflight -- --needs api,web,test,browser,storage
pnpm --filter @southneuhof/api db:migrate
pnpm --filter @southneuhof/api db:seed
pnpm dev
```

The seed uses `CARTA_ADMIN_EMAIL` and `CARTA_ADMIN_PASSWORD`. Open the web
port from `apps/web/.env`. Keep `VITE_API_URL` and the API origin settings
consistent with the local ports.

### Check changes

Run workspace checks from the root.

```sh
pnpm verify:module
pnpm test
pnpm type-check
```

Run browser proof for selected routes with a local configuration.

```sh
pnpm verify:ui --config <path.json>
```

See [module verification](.agents/skills/verify-carta-module/SKILL.md) for
focused checks, browser configuration, and test database recovery.

## Workspace

| Path | Owner |
|---|---|
| [apps/api](apps/api/README.md) | API routes, schemas, storage, and permissions |
| [apps/web](apps/web/README.md) | Web routes, resources, and application adapters |
| [packages/sprindle](packages/sprindle/README.md) | Backend routes and operations |
| [packages/loom](packages/loom/README.md) | Vue resources, views, and inputs |
| [packages/spool](packages/spool/README.md) | Print and XLSX exports |
| `packages/utilities` | Shared frontend utilities |
| [plans](plans/README.md) | Active module designs |

## Work on a module

- Start with [AGENTS.md](AGENTS.md) and the [Carta glossary](CONTEXT.md).
- Use [API conventions](.agents/skills/api-conventions/SKILL.md) for backend work.
- Use [web architecture](docs/architecture/web-application-architecture.md) for OpenAPI clients and resources.
- Use [file routing](docs/architecture/file-routing.md) for navigation and access.
- Use [DESIGN.md](DESIGN.md) for visual rules and [web surfaces](.agents/skills/web-ui-surfaces/SKILL.md) for component APIs.
- Follow [framework sync](docs/framework-sync.md#update-carta-packages-in-a-project) for upstream updates.
