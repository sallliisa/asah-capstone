# De Mansion Desk project brief

Asah 2026, Team A26-CS299

The [submitted Project Brief](https://docs.google.com/document/d/1OY36lG18VZTJ-pDZHTZZTY8XIExMwlZa5LNNIbqRD4c/edit?usp=sharing) contains the full technical checklist, results, evaluation, and deliverable links. The [root README](../../README.md) gives the demo accounts and direct entry points.

## Business need

The owner of Kos De Mansion records boarding-house payments in a book and keeps track of rent, air-conditioner service, and tax deadlines separately. The owner needs one place to see what is due and confirm which payments are complete.

## Product

The mobile web app manages rooms and tenants, generates recurring activities, and lets the owner track work progress and payment settlement separately. The owner can attach a receipt, check cash by room and period, and open an activity from a notification. Tenant history follows the tenant across room changes. Occupants can report room problems, and the owner can track each report and link it to a repair activity.

Pi answers questions about the boarding house using permitted app records and Indonesian guides. The tenant assessment model ranks records for owner review. The app shows a separate state when the history is too short.

## Demo and evidence

- Follow the [reviewer guide](reviewer-guide.md) to inspect rooms, activities, payments, notifications, assessment history, spreadsheet exports, and both issue-report roles.
- Confirm recurring schedules, settled cash totals, source links in Pi answers, saved conversations, and the [interactive Swagger UI](https://capstone.southneuhof.tech/api/docs).
- Review model metrics on the documented simulation data splits and record owner feedback separately.

## Project records

- [Project scope, team, and schedule](../../Project%20Plan%20-%20A26-CS299.md)
- [Current verification](verification.md) and [historical workstream records](../../plans/capstone-workstreams.md)
- [Synthetic data and operational analysis](../../analysis/README.md)
- [Model cards and serving instructions](../../services/models/README.md)
