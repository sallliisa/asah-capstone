# Capstone workstream index

Designs: Approved by the user.
Implementation: All six workstreams are implemented. The [current capstone verification record](../docs/capstone/verification.md) contains the 20 December 2026 deployment check. Use the [reviewer guide](../docs/capstone/reviewer-guide.md) for the hosted app and the model cards for the deployed model versions. The November results below record earlier releases.

The [final review](capstone-final-review.md) records the agreed scope. The
[working notes](capstone-working-notes.md) record the discussion. Each design
owns its feature rules. Git contains the earlier delivery checkpoints.

The [local deployment guide](../deploy/README.md) describes the live site.
The [24 November local verification record](../docs/capstone/verification.md)
covers the Settings permission fixes, dashboard additions, interactive API
reference, and tenant issue reports. The production checkpoint below records
the earlier deployment.

| Order | Workstream | Owning designs | Current delivery |
|---|---|---|---|
| 1 | Tenant activity history | [Activities](activities/design.md), [Rooms](rooms/design.md) | Implemented. Database checks prove historical attribution, moves, corrections, and former-tenant selection. Final authenticated form interaction remains unverified. |
| 2 | Notifications and PWA | [Notifications](notifications/design.md) | The local API runs the minute worker. Installed-iPhone permission, registration, visible delivery, and opening the Activity from the push all pass. Temporary test records were removed. |
| 3 | Tenant attention model | [Tenant assessment](room-detector/design.md), [delivery plan](room-detector/implementation-plan.md) | Implemented. Deployed gradient-boosted trees v3 loads successfully and saved results appear in the app. The fresh synthetic comparison detected 107 of 107 C cases. See the [current model card](../services/models/model-card.md). |
| 4 | Dashboard and DS analysis | [Dashboard](dashboard/design.md) | Financial filters, tenant projections, and executed analysis are implemented. Local signed-in rendering was observed; final production filter and form interaction remains unverified. |
| 5 | Pi through Wisp | [Pi chat](pi-chat/design.md) | Production owner session handoff, native generation, read tools, and Wisp conversation reopening pass. Final browser origin and iPhone panel checks remain unverified. |
| 6 | Intent classifier and RAG | [Intent classifier](intent-classifier/design.md), [RAG](rag/design.md) | Intent classifier v4 is loaded by the local model service. Workers AI, Vectorize, private context selection, and routing audits have recorded integration evidence. See the [current classifier card](../services/models/intent-model-card.md) and [RAG evaluation](../analysis/rag/retrieval-current.json). |

## Historical production checkpoint, 17 November 2026

The team promoted deployment dpl_BTbjWADLzhtdKD5sYUSHnN5mdxNR on the former
host. Its source commit was 4094d6f.
Existing database, storage, and login secrets were preserved. Production now
explicitly sets CARTA_ADMIN_EMAIL for the existing notification owner; the
authenticated inbox and push public-key checks pass.

The model service at https://models.southneuhof.tech requires its service token.
The VPS runs kos-models.service and kos-jobs.timer as muslik. Repeated minute
runs pass. The existing CloudflareOS tunnel route remains available.

CloudflareOS workspace Kos De Mansion has the native MCP connection and the
base kos-assistant skill. A Kos app tools binding holder exposes KOS_TOOLS in
new chats. The grant names only getQuestionContext and readAppData. The four
private workflow documents were not uploaded to CloudflareOS.

The user chose a public, unauthenticated /api/pi-tools endpoint for internal
testing. Anyone with the URL can invoke these two read tools using the configured
owner's current read permissions. No OAuth work is pending. App login, owner-only
Wisp handoff, model tokens, job tokens, and Cloudflare credentials retain their
protections.

Real native chats called the classifier and retrieved monthly rent guidance
with a source reference. A separate new chat read current cash and linked its
supporting Activity. Fresh database reads confirmed both routing audits. Wisp
reopened the linked answer in the same saved native conversation. See
[Pi verification](pi-chat/verification.md) and
[native setup proof](../deploy/cfos-verification.md).

## Remaining acceptance and limits at the 17 November checkpoint

The installed iPhone Home Screen test passes. The user confirmed visible
receipt and opening the Activity page by tapping the push. The labeled temporary
Activity, inbox/delivery rows, and inactive plan were removed after the check.
The real device subscription remains registered.

The user explicitly deferred final production browser interaction, browser
origin behavior, and iPhone chat panel layout. These remain unverified and do
not block the user-selected app delivery. Submission packaging is outside this
completion boundary.

The final Pi scope check found and corrected a skill-invocation defect. Both
prior failures and ten fresh unrelated questions now receive a refusal or domain
clarification without unrelated content. All twelve call the classifier. A normal
rent-policy control still answers with its source. Thirteen fresh routing-audit
reads pass. See [the recorded cases](../analysis/pi/scope-verification.json).
The classifier misroutes three unrelated examples to Guidance; the assistant's
scope rule still refuses them. This is retained as a model limitation.

At this checkpoint, the earlier tenant model had C recall of 0.8427 against a 0.85 target, and two authored repair-burst cases were under-ranked. Intent v3 had synthetic macro F1 of 0.8326. Later model revisions are recorded below and in the current cards. Authored and synthetic evaluations do not establish accuracy on real tenants or real owner questions.

The active RAG corpus passed 166 authored validation and 32 fresh held-out test
questions. Held-out precision is 1.0, recall 0.7917, unsupported answers 0.
The small authored evaluation is not evidence of general accuracy.

## Follow-up

Tenant assessments use recorded activity history. The manual coverage form and
its write route are retired. The [application check audit](check-removal-audit.md)
records the other first-pass items and lower-priority candidates.

### Local scheduling and model work, 24 November 2026

- Schedule once creates a Planned Activity with an editable deadline. Recurring
  plans open tasks early by a configurable number of days. Each scheduled
  Activity gets one inbox notification when it opens. See the
  [Activity contract](activities/design.md) and the
  [notification contract](notifications/design.md).
- The local tenant model found 107 of 107 C cases in a fresh synthetic set,
  compared with 101 for the baseline. False positives fell from 28 to 8.
  See the [tenant model card](../services/models/model-card.md).
- On 114 fresh Indonesian questions, intent v4 raised correct Rooms routes from
  6 to 12 of 30 and Guidance routes from 0 to 8 of 30. Wrong tool routes fell
  from 8 to 1. See the [intent verification](intent-classifier/verification.md).
- The offline RAG comparison retains the active retrieval policy. A cutoff
  candidate recovered four supported answers on each archived score snapshot
  with no unsupported returns. The same question set was used in both snapshots.
  Fresh hosted retrieval and the hosted cascade remain unverified.

## Delivery rules

Keep domain rules in their owning designs. Activities owns attribution and
recurrence. Notifications queues one inbox entry when the task opens. Dashboard and Pi project
existing records and assessments. Keep verification records with actual proof,
failed checks, limits, and unfinished acceptance. Commit each completed checkpoint.
