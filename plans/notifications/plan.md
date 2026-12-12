# Notification delivery plan

Design is approved. Implementation is in progress.

The existing recurrence operation owns due Activity creation. The notification
job creates one recipient/activity inbox entry and pending device deliveries,
then attempts push. The pending queue survives restart. No send-time or age
policy is added. A failed send leaves the inbox entry.

Subscriptions store the registering app session identity for explicit logout
cleanup. Natural session expiry does not suppress push. Actual phone delivery
remains best-effort and tapping protected data can require login.

Completed source work includes storage, owner guards, list/unread/read APIs,
subscription registration/removal, explicit sign-out cleanup, the internal job
endpoint, the VPS job runner, standard inbox, unread counts, device controls,
manifest, and service worker. Current work is final checks and delivery proof.

For push delivery, set `WEB_PUSH_PUBLIC_KEY`, `WEB_PUSH_PRIVATE_KEY`, and
`WEB_PUSH_SUBJECT` in the live API environment. Set `CARTA_ADMIN_EMAIL`
or specify the owner with `NOTIFICATION_OWNER_USER_ID`. Keep keys out of Git.

The [local API service](../../deploy/README.md) starts the minute worker.
It runs the notification job directly. Do not schedule a second copy.

Real iPhone subscription permission, delivery, and notification taps require
the owner's device. No mocked provider result establishes those outcomes.
