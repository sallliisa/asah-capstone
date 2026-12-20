# Capstone verification record

## Hosted application verification on 20 December 2026

The reviewers' test accounts use the local release at [capstone.southneuhof.tech](https://capstone.southneuhof.tech). The original presentation cohort has 40 rooms. The occupant test account initially had no assigned room. The owner created the separate DEMO room and the activity `Pemeriksaan keran (Demo Asesor)` for the issue-report demonstration. The original cohort remains available for assessment and cash review.

The first hosted issue-report request failed with HTTP 500 for both roles because `issue_reports.evidence` was missing. A backup of the release database was saved locally before applying [the existing migration](../../apps/api/drizzle/20261216165425_issue-report-evidence/migration.sql) with Drizzle. The migration succeeded. The following checks ran again against the hosted application.

| Check | Observed result |
| --- | --- |
| Login and role | Both test accounts signed in and signed out successfully. The owner has Owner and Administrator roles. The occupant has the Occupant role. |
| Demo login card | The login screen shows the Pemilik and Penghuni buttons at desktop and 375px phone widths. Both buttons signed in to the expected role and opened Dashboard and Laporan kendala respectively. Swagger UI opens in a separate tab without login. |
| Swagger and OpenAPI | Anonymous requests for Swagger UI, its JavaScript and CSS, and the OpenAPI JSON returned HTTP 200. In an anonymous browser, the login-page link opened Swagger UI in a new tab and executed the public health request successfully. Rooms list returned HTTP 401 without a session. Previous signed-in checks returned room records for the owner and HTTP 403 for the occupant. |
| Owner permissions | The owner API reads for rooms, activities, tenant assessments, recurring plans, notifications, and issue reports returned HTTP 200. |
| Occupant permissions | The occupant could list reports and its assigned room. The room, activity, assessment, recurring plan, and notification list requests returned HTTP 403. Another occupant's report returned HTTP 404. The occupant could not change its own report status. |
| Issue report with image | The occupant obtained an upload URL and uploaded a sample PNG. Report creation returned HTTP 201. The owner read the report and downloaded identical image bytes. |
| Owner follow-up | The owner linked the demo repair, resolved the report, and read the saved repair link. The occupant read the saved resolved status. Its response omitted the repair link. The temporary report and uploaded image were removed after the check. |
| Dashboard room review | Chromium showed the grade C room tiles, reasons, room link and grade filter. The C filter selected and cleared. |
| Assessment traceability | A grade C tenant profile opened the prediction-history dialog with the deployed model version. A linked activity opened from Kegiatan terkait. |
| Dashboard dates and cash | The dashboard displayed 1 to 30 November 2026, all rooms, with Rp 62,500,000 income, Rp 705,000 expenses, and Rp 61,795,000 net cash in the presentation records. The chart category tab rendered and the cash link opened Keuangan with the settled-payment filter. The default December period had no settled payments. |
| Spreadsheet | The owner opened the Keuangan export preview and downloaded an XLSX file. |
| Responsive layout | The dashboard rendered in Chromium at 1440, 1024, and 390 pixels. The 1024 and 390 pixel checks had no document-width overflow. |
| Occupant browser workflow | The report list rendered at 390 pixels. The Laporkan kendala action opened the create form and its Kirim laporan button. |
| Model serving | The internal FastAPI health endpoint returned HTTP 200, `ready: true`, tenant model `tenant-hgb-v3-17176ab74210`, and `intentReady: true`. The intent endpoint returned Finances for a repair-expense question and uncertainty for an unrelated cooking question, using `intent-v4-a73dd8e45793`. The retired public model hostname returned HTTP 404. |
| Chatbot access and workspace | The owner opened Wisp in Chromium. The initial chat entered another workspace and requested a new connection. The app now selects Kos De Mansion before displaying Wisp. A new finance chat returned Rp 705,000 in November repair expenses, with links to three source activities. The total matched the dashboard. A fresh browser session reopened the same conversation and answer. The saved demo conversation is titled Demo Asesor - Keuangan November 2026. |
| Guidance retrieval | The initial Workers AI and Vectorize requests returned HTTP 401. After renewal of the token on 20 December, Workers AI returned a 1,024-dimension BGE-M3 embedding and the Vectorize index request returned HTTP 200. Three hosted context requests entered Guidance via intent v4. The monthly rent question returned `ok` with Prosedur operasional kos, section Sewa dan pencatatan uang. The move-out and general activity-category questions returned `no-match`. A new conversation in the hosted chatbot answered the monthly rent question and cited the retrieved title and section. |

The [README](../../README.md) links to the application, accounts, Swagger reference, sample questions, model downloads, and analysis. The [reviewer guide](reviewer-guide.md) gives the sequence to inspect the evidence. The model folder contains both joblib artifacts and their checksum files. The team confirmed that the assessor account has access.

The final `pnpm verify:module --concurrency 1` passed the API build, all 107 API tests, API lint, web type check, all 157 web tests, the web architecture check, and web lint. Web lint reported eight existing native-control advisories. The isolated database refresh and the three focused MCP context tests passed after correcting the test fixture and reset script.

The current finance conversation used Muse Spark 1.3 Contributor. The November Web Push, retrieval, and native scope evaluations remain available in the [workstream evidence](../../plans/capstone-workstreams.md). Physical-device checks and the UMKM owner trial for the current release remain open. The scheduled UMKM demo period is 24 to 31 December 2026. The model results use simulated records and authored questions.

## Historical local verification on 24 November 2026

The checks used sample records, a local PostgreSQL database, and isolated object storage.

| Check | Observed result |
| --- | --- |
| Room deletion | The API rejects deleting a room that still has saved records attached. |
| Settings access | The Users, Roles, and Permissions menus use the same list grants as their API routes. The detail routes use the detail grants. |
| Tenant filter | A caller with Activity read access can filter Activities and settled financial totals by tenant. The tenant directory still requires its own permission. |
| Issue report access | Each occupant can submit for an assigned room and read their own report history. The API denies reports from other occupants, owner updates, and Activity data to the occupant. |
| Owner follow-up | The owner can update a report and link a corrective repair for its room. The API rejects an unrelated repair. |
| Report pages | A signed-in occupant landed on Issue Reports and saw their report. The owner edited the status in the web form. A new occupant request confirmed the saved status. |
| Dashboard | The dashboard rendered live charts and the labeled synthetic report cleanly across desktop, tablet, and phone viewport widths. |
| Receipt storage | A receipt uploaded on a settled Activity stayed attached and downloaded back intact. |
| Interactive API reference | Anonymous access is rejected. A signed-in owner opened Swagger UI and ran the Rooms list operation successfully. |

The API, SDK, and web type checks passed. The web production build passed with
warnings for the browser data age and large chunks. Seven navigation manifest
tests passed. These checks used the combined local code.

## Owner trial

Use an account and records for the trial. Record the device, browser, date, and result for each task. Keep account details and session information out of screenshots and recordings.

1. Assign a tenant to a sample room. Compare its status with the dashboard.
2. Set up monthly rent and four-month air-conditioner service. Follow a due reminder to the activity.
3. Settle a sample payment and attach a receipt. Compare the payment with the cash total for its date and room.
4. Submit a room issue as the occupant. Review and resolve the issue as the owner. Read the changed status as the occupant.
5. Ask the owner to describe any step they could not complete without help. Record the result and the proposed correction.

The owner trial and physical-device checks for the current build remain open. The 20 December hosted verification above records the issue-report migration and current access checks.
