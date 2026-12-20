# De Mansion Desk

De Mansion Desk is the Asah 2026 capstone project of team A26-CS299. It is a web app for the owner and occupants of Kos De Mansion. The owner previously recorded payments in a book and tracked monthly rent, four-month AC servicing, and tax deadlines from memory. The app manages rooms, tenants, recurring work, payments, receipts, reminders, and reports of room problems. The owner can review cash and tenant history or ask the chatbot about kos records and procedures.

## Try the app

Open [De Mansion Desk](https://capstone.southneuhof.tech) in a phone or desktop browser. Select **Pemilik** or **Penghuni** in the demo account card to sign in with the test accounts below. The login screen also opens the public Swagger UI in a new tab. Sign in before executing protected operations.

| Account | Email | Password | Access |
| --- | --- | --- | --- |
| Owner | `owner@capstone.example` | `MAxPRiqU63dWPbm2VCwTI9V8` | Dashboard, operations, settings, assessments, chatbot, reports |
| Occupant | `demo.tenant@capstone.example` | `Demo-vh9tPe3M-9a` | Submit a room issue and check its status |

The occupant account is assigned to **DEMO (Kamar Uji Asesor)**. This room and the activity named **Pemeriksaan keran (Demo Asesor)** are available for the report workflow. Use this room for new test records. The existing 40-room presentation cohort contains sample tenant and activity histories.

## Review the application

| Feature | Where to check |
| --- | --- |
| Room occupancy and tenant assessment | [Dashboard](https://capstone.southneuhof.tech/dashboard). Click a room tile. Select a grade or a follow-up reason in the legend to highlight matching rooms. |
| Tenant history and model evidence | [Pengguna](https://capstone.southneuhof.tech/settings/users). Select a tenant with grade B or C. Open **Kegiatan terkait**, follow an activity link, then open **Riwayat penilaian** to inspect saved model versions. The **Riwayat kegiatan** tab includes historical tenant activities. |
| Cash and supporting transactions | [Dashboard](https://capstone.southneuhof.tech/dashboard). Scroll to **Arus kas**, select 1 to 30 November 2026 for settled example transactions, change the room, and click a cash total to open the matching settled transactions. |
| Financial spreadsheet | [Keuangan](https://capstone.southneuhof.tech/income-expenses). Apply a filter and use the download menu to export XLSX. |
| Work and payments | [Kegiatan](https://capstone.southneuhof.tech/activities). Open an activity to see separate work and payment states, dates, and its receipt. **Jadwalkan sekali** creates a planned activity. **Tenant changes** appears on activities with recorded attribution corrections. |
| Recurring work | [Jadwal berulang](https://capstone.southneuhof.tech/recurring-plans). Inspect a monthly rent or four-month servicing plan and its advance notice interval. |
| Notifications | [Notifikasi](https://capstone.southneuhof.tech/notifications). Open a reminder to its source activity. Choose **Aktifkan notifikasi** to subscribe to Web Push. On iPhone, first add the website to the Home Screen and open it there. The signed-in owner receives due reminders. |
| Occupant reports | [Laporan kendala](https://capstone.southneuhof.tech/issue-reports). Sign in as the occupant and submit a report for DEMO, with a sample image if desired. Sign in as the owner to update the status and link the demo repair. Sign in as the occupant again to check the result. |
| Access control | [Peran](https://capstone.southneuhof.tech/settings/roles) and [Izin akses](https://capstone.southneuhof.tech/settings/permissions). Inspect the permissions for Owner and Occupant. Sign in as the occupant to see its restricted menu. |

For a guided evaluation in this order, see the [reviewer guide](docs/capstone/reviewer-guide.md) and the illustrated [owner guide](docs/capstone/panduan-pemilik.pdf).

Tenant grades determine the order of review of the related activity and payment records. A means Rutin, B means Perlu dicek, and C means Cek lebih dulu. The app shows Data belum cukup when the records do not meet the model's requirements. The grades describe review priority based on recorded facts.

### Try the chatbot

Sign in as the owner and select **Buka Chatbot**. The chatbot reads app data and the kos guides, and retains conversation history. Ask the following questions in Indonesian.

| Question | What to check |
| --- | --- |
| Siapa yang menunggak sewa? | Live unpaid rent from previous months and links to supporting records. |
| Berapa total pengeluaran perbaikan pada November 2026? | A settled cash total, its period, and supporting records. |
| Kalau Oktober 2026? | The follow-up retains the context of the previous question. |
| Apa aturan sewa bulanan di kos? | An answer from Prosedur operasional kos, section Sewa dan pencatatan uang. |
| Kenapa penghuni kamar 202 mendapat nilai C? | An explanation of the stored facts if that room has an assessment. Choose a room with a current B or C grade if needed. |
| Bagaimana cara memasak nasi goreng? | A refusal or clarification that keeps the conversation within kos operations. |
| Tolong lunasi pembayaran tersebut. | The chatbot explains how the owner can settle it using the app form. |

Reopen **Demo Asesor - Keuangan November 2026** from the chat history to inspect the verified finance question and source links. The app opens the Kos De Mansion workspace before displaying Wisp. The demo owner shares its native chat history with other uses of the same test account. Use fictional queries. The chatbot has two read-only app tools. It cannot change records.

### Interactive API documentation

- [Swagger UI](https://capstone.southneuhof.tech/api/docs). Open the interactive reference without signing in. Expand `GET /rooms/list`, select **Try it out**, enter `page=1` and `pageSize=10`, then select **Execute**. An anonymous request receives HTTP 401. Sign in as the owner in the same browser and execute it again to receive the paginated list. The occupant receives HTTP 403 because its role lacks room-list permission.
- [OpenAPI 3.1 JSON](https://capstone.southneuhof.tech/api/openapi.json). This describes the request, response, and error contracts. It is available without login.
- [API health](https://capstone.southneuhof.tech/api/health). A healthy API returns `{"ok":true}`.
- CloudflareOS connects to `POST https://capstone.southneuhof.tech/api/pi-tools` through MCP. The test endpoint exposes `getQuestionContext` and `readAppData`. Both are read-only and use the configured owner's read grants. The endpoint is public for the fictional-data demo.

See the [API reference instructions](apps/api/README.md#explore-the-api) for the local URLs and the session cookie behavior. The FastAPI model service runs on the same server as the application backend. Its health and inference routes require a service token. The assessor can exercise the models through the dashboard and chatbot. See [model serving](services/models/README.md#serve) for local inference instructions.

## AI and data science

### Datasets and preprocessing

| Source | Use |
| --- | --- |
| [Tenant history generator](services/models/src/kos_models/generate.py) and [generated dataset](services/models/tenant-data.tar.gz) | 600 fictional tenants and 10,800 monthly snapshots, based on the operating intervals and review scenarios established for Kos De Mansion. |
| [Intent dataset](services/models/intent-dataset.jsonl) and [natural questions](services/models/intent-natural.jsonl) | 1,000 template questions in Indonesian plus 248 handwritten training and 74 validation questions. The five intents are rooms, schedules, finances, guidance, and out of scope. |
| [Kos guides](apps/api/knowledge/guides) and [workflow contexts](apps/api/knowledge/workflows) | Team-authored operating and application guidance for retrieval and chatbot context. |

The [data dictionary](services/models/data-dictionary.md) describes the fields, eligibility rules, labels, and partitions. The tenant generator excludes future events from each snapshot, uses known amounts for eligible records, and keeps each related tenant/room group in one split (420 training, 90 validation, 90 test tenants). The shared feature calculator transforms repair, cleaning, and rent histories into numerical features. The eligible tenant dataset contains 7,082 A, 382 B, and 417 C snapshots. The selected model uses balanced class weights and fits 5,560 eligible training snapshots. The evaluation reports grade C recall, ordinary-record false positives, and macro F1 because the classes differ in size.

The intent classifier uses word and character TF-IDF with logistic regression. The original grouped dataset has 140 training, 30 validation, and 30 test questions in each intent. The model uses balanced class weights and gives the handwritten training questions three times the weight of template examples. Validation determines the confidence threshold. Related paraphrases remain in one partition.

### Tenant assessment model

The team compared two trained models on the same 2,371 eligible snapshots from two held-out synthetic cohorts.

| Metric | Isolation Forest v2 | Histogram gradient-boosted trees v3 |
| --- | ---: | ---: |
| Macro F1 | 0.7142 | 0.9832 |
| Grade C recall | 101/107 | 107/107 |
| A records flagged B or C | 28/2,140 | 8/2,140 |

The team selected v3 because it detected all 107 grade C cases, reduced false positives, and corrected the two previously under-ranked repair scenarios. The model adds the count of settled late rent payments to nine previous features. The deployed version is `tenant-hgb-v3-17176ab74210`.

See the [training notebook](services/models/notebooks/tenant-detector.ipynb), [model card](services/models/model-card.md), and [full evaluation](services/models/evaluation.json).

### Intent classifier

| Metric | v3 | v4 |
| --- | ---: | ---: |
| Grouped test macro F1 | 0.8326 | 0.9184 |
| Grouped test accepted questions | 76/150 | 82/150 |
| Wrong workflow routes on 114 fresh handwritten questions | 8 | 1 |
| Correct clarification on 16 ambiguous questions | 15 | 16 |
| Explicit rejection on 14 unrelated questions | 0 | 6 |

The deployed model, `intent-v4-a73dd8e45793`, improves routing and clarification on the authored evaluation. Its confidence cutoff is 0.80. It can return uncertainty for clear questions and unrelated questions. On the fresh set it routes 32 of 84 clear domain questions correctly and makes one incorrect workflow route. The chatbot has separate scope instructions.

See the [training notebook](services/models/notebooks/intent-classifier.ipynb), [model card](services/models/intent-model-card.md), [evaluation](services/models/intent-evaluation.json), and [fresh questions](services/models/evaluations/intent-fresh-v4.jsonl).

### Retrieval and chatbot evaluation

The chatbot uses an Indonesian prompt and the intent classifier to select a workflow context. Workers AI embeds the question with BGE-M3. Vectorize finds matching passages, a vector/BM25 score ranks candidates, and a BGE reranker checks the best passage. The language model in CloudflareOS uses the selected context, source references, and permitted app data.

| Held-out retrieval metric | Result |
| --- | ---: |
| Precision | 1.00 |
| Recall | 0.7917 (19 of 24 answerable cases) |
| Accepted unsupported cases | 0 |

On 20 December, the live finance question returned the correct November repair total and source records. After renewal of the Cloudflare token, Workers AI and Vectorize requests succeeded. The live chatbot answered the monthly rent question and cited Prosedur operasional kos, section Sewa dan pencatatan uang. Two other guidance questions returned `no-match`. The retrieval metrics above record the earlier evaluated corpus.

The archived test on 17 November 2026 checked ten unrelated questions and found two unrelated answers. After correction of the base skill, both failed questions and ten fresh unrelated questions received a refusal or clarification. All 12 called the classifier. The rent-policy control answered with a source. Three unrelated questions routed to Guidance, but the assistant still refused them. The [scope evaluation](analysis/pi/scope-verification.json) lists every question, response, and routing outcome. See the [retrieval report](analysis/rag/retrieval-current.json), [knowledge guide](apps/api/knowledge/README.md), and [assistant instructions](apps/api/knowledge/agent-skills/kos-assistant/SKILL.md).

### Operational analysis

The [executed notebook](analysis/notebooks/operations-analysis.ipynb) examines open tasks, settled cash, and tenant review priorities. The [June 2026 synthetic report](analysis/report.json) identifies 36 overdue rent occurrences, routine cleaning as the largest expense category, and eight grade C examples with supporting activity IDs. A separate SQLite query checked the cash totals against the raw records. The app applies the operational calculations to its own database. Use the report for the simulation findings and the dashboard for current application records.

### Download both trained models

The [model folder](https://drive.google.com/drive/folders/1IgDBstorQ6hlxoqpbwCmxwocTbK7lida?usp=sharing) contains both model files and checksums. The assessor account `capstone@student.devacademy.id` has access, as confirmed by the team.

| Model | Artifact | SHA-256 checksum |
| --- | --- | --- |
| Tenant assessment | [tenant-detector.joblib](https://drive.google.com/file/d/1qD1yBpf38udvieSa0KNdE8e2t1ThN_in/view) | [tenant-detector.sha256](https://drive.google.com/file/d/1AQOuDtK5IxnP-n3pvFrJtPOCR-qji5m6/view) |
| Intent classifier | [intent-classifier.joblib](https://drive.google.com/file/d/143T-dAYGWTiSe_0LxtDitsUOgZT_2Ocb/view) | [intent-classifier.sha256](https://drive.google.com/file/d/1MZhUVLvi2anL3UmLrUfZgMA4JmySKsgF/view) |

Download the four files into `services/models/artifacts/`. The [model service README](services/models/README.md) gives training, serving, and checksum verification commands.

## System architecture

```mermaid
flowchart LR
    Browser[Vue web app] -->|REST and session| API[Hono API]
    API --> DB[(PostgreSQL)]
    API -->|Signed URLs| Storage[(MinIO / S3)]
    Browser -->|Upload and download| Storage
    API --> Models[FastAPI: tenant model and intent classifier]
    Browser -->|Wisp chat| Pi[CloudflareOS: Pi and LLM]
    Pi -->|MCP read tools| API
    API -->|Embedding and reranker| AI[Workers AI]
    API -->|Passage search| Index[(Vectorize)]
    API -->|Due reminders| Push[Web Push]
    Push --> Browser
```

The API runs a worker at startup and every minute. It processes recurring and one-time schedules, creates reminders, attempts push delivery, and updates tenant assessments. The app stores prediction history and intent routing audits in PostgreSQL. Receipt and report image bytes reside in S3-compatible storage. The model service loads verified joblib artifacts and uses no app database credentials. Cloudflare Tunnel and Nginx publish the web build and API on one HTTPS origin. The model service is internal to that server.

| Technology | Source and purpose |
| --- | --- |
| [Vue 3](https://vuejs.org/), [Vite](https://vite.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS](https://tailwindcss.com/) | Web app, build, types, and styling. See [web dependencies](apps/web/package.json). |
| [Loom](packages/loom), [Spool](packages/spool), [Chart.js](https://www.chartjs.org/) | Resource forms and lists, spreadsheet and print exports, and dashboard charts. |
| [Hono](https://hono.dev/), [Sprindle](packages/sprindle), [Zod](https://zod.dev/), [Better Auth](https://www.better-auth.com/) | HTTP routes, schema validation, authorization and login. See [API dependencies](apps/api/package.json). |
| [PostgreSQL](https://www.postgresql.org/), [Drizzle ORM](https://orm.drizzle.team/), [MinIO](https://min.io/) | Persistent data, database migrations, and file storage. |
| [Scikit-learn](https://scikit-learn.org/), [NumPy](https://numpy.org/), [joblib](https://joblib.readthedocs.io/), [FastAPI](https://fastapi.tiangolo.com/), [Uvicorn](https://www.uvicorn.org/) | Model training, feature calculation, artifact persistence, and inference. See [Python dependencies](services/models/pyproject.toml) and [uv lock file](services/models/uv.lock). |
| Wisp, CloudflareOS, [Workers AI](https://developers.cloudflare.com/workers-ai/), [Vectorize](https://developers.cloudflare.com/vectorize/) | Chat UI, native generation and MCP tool calls, BGE-M3 embedding, BGE reranking, and indexed passages. See [integration details](deploy/cfos-verification.md). |
| [Nginx](https://nginx.org/), [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/), systemd | Hosted web/API, model and database services. See [deployment runbook](deploy/README.md). |

## Submission artifacts

| Artifact | Description |
| --- | --- |
| [Project brief](https://docs.google.com/document/d/1OY36lG18VZTJ-pDZHTZZTY8XIExMwlZa5LNNIbqRD4c/edit?usp=sharing) | Submitted project results, technical checklist, evaluation, and deliverable links. |
| [Project plan](Project%20Plan%20-%20A26-CS299.md) | Business scope, team, schedule, and acceptance criteria. |
| [Presentation slides](docs/capstone/presentasi-capstone.pdf) | Business need, workflow, architecture, evaluation, and rollout plan. |
| [Pitching video](https://youtu.be/dA8ayQHCwaI) | Team presentation and demo. |
| [Captioned app demo](docs/capstone/demo-capstone.webm) | Dashboard, occupant reports, and API reference with sample data. |
| [Owner guide](docs/capstone/panduan-pemilik.pdf) | Illustrated instructions in Indonesian for owner and occupant. |
| [Low-fi mockup](docs/capstone/mockup-lowfi.pdf) | Eight initial screen layouts. |
| [Verification record](docs/capstone/verification.md) | Dated app, model and integration checks, and open acceptance items. |
| [Workstream index](plans/capstone-workstreams.md) | Owning designs and historical delivery evidence. |
| [Database migrations](apps/api/drizzle) | PostgreSQL schema and changes. |

## Quickstart

Install Node.js 24 or newer, Git, PostgreSQL, and S3-compatible storage. Use the pnpm version in [package.json](package.json).

```sh
pnpm install --frozen-lockfile
pnpm setup:local
```

The setup command creates missing files from the templates. Set the values for your own local services.

| File | Settings |
| --- | --- |
| [apps/api/.env.example](apps/api/.env.example) | API port, origins, database, Better Auth, seed administrator, storage, and AI services |
| [apps/web/.env.example](apps/web/.env.example) | Web port and API proxy target |
| [apps/api/.env.test.example](apps/api/.env.test.example) | Isolated Vitest database |
| [apps/api/.env.e2e.example](apps/api/.env.e2e.example) | Isolated browser test database and storage overrides |

```sh
pnpm module:preflight -- --needs api,web
pnpm --filter @southneuhof/api db:migrate
pnpm --filter @southneuhof/api db:seed
pnpm dev
```

The seed creates the administrator from `CARTA_ADMIN_EMAIL` and `CARTA_ADMIN_PASSWORD`, room types, activity categories, and roles. Open the web port from `apps/web/.env`. Keep `VITE_API_URL`, `API_PORT`, `APP_ORIGIN`, and `BETTER_AUTH_URL` consistent. Create sample occupants, rooms, and activities using the UI. The hosted application already contains the presentation records.

### Run the AI model service locally

Install Python 3.11 and [uv](https://docs.astral.sh/uv/). Download the two reviewed artifacts and checksums above, then follow [model serving](services/models/README.md#serve). To reproduce the training and analysis, run the documented generator and training commands and open the three notebooks.

Set `MODEL_SERVICE_URL` and `MODEL_SERVICE_TOKEN` in the API environment. For the full chatbot integration, configure a CloudflareOS account and connect the two app tools. See [CloudflareOS setup](deploy/cfos-verification.md), [knowledge ingestion](apps/api/knowledge/README.md), and the [API environment template](apps/api/.env.example).

### Check changes

Run the following from the repository root after configuring the isolated test targets and storage.

```sh
pnpm module:preflight -- --needs api,web,test,browser,storage
pnpm verify:module
pnpm test
pnpm type-check
```

Run browser proof for selected routes with `pnpm verify:ui --config <path.json>`. See [module verification](.agents/skills/verify-carta-module/SKILL.md) for focused checks and browser configuration.

## Limits and planned acceptance

- Model training, evaluation, and operational analysis use fictional data and authored questions. Accuracy in the actual kos remains unmeasured.
- The dashboard uses saved app records. The June 2026 analysis uses a separate synthetic dataset.
- The chatbot can ask for clarification and retrieval may fail to find supporting guidance. The owner checks the cited records and makes changes through forms.
- WhatsApp reminders were an optional feature in the plan and were deferred. The app includes an inbox and Web Push.
- Owner trial and UMKM feedback are scheduled for the demo period of 24 to 31 December 2026. See the [verification record](docs/capstone/verification.md) for the latest results and pending items.

## Workspace

| Path | Responsibility |
| --- | --- |
| [apps/api](apps/api/README.md) | API routes, schemas, permissions, storage, and worker |
| [apps/web](apps/web/README.md) | Vue routes, resources, and app adapters |
| [services/models](services/models/README.md) | Model training, notebooks, evaluation, and inference |
| [analysis](analysis/README.md) | Operational analysis and output report |
| [packages/sprindle](packages/sprindle/README.md) | Backend routes and operations |
| [packages/loom](packages/loom/README.md) | Frontend resources, views, and inputs |
| [packages/spool](packages/spool/README.md) | Print and XLSX exports |
| `packages/utilities` | Shared frontend utilities |
| [plans](plans/README.md) | Module designs and verification records |

For development, start with [AGENTS.md](AGENTS.md), the [Carta glossary](CONTEXT.md), [API conventions](.agents/skills/api-conventions/SKILL.md), [web architecture](docs/architecture/web-application-architecture.md), [file routing](docs/architecture/file-routing.md), and [DESIGN.md](DESIGN.md). Follow the [framework sync procedure](docs/framework-sync.md#update-carta-packages-in-a-project) for upstream package updates.
