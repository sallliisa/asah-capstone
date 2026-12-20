# Deploy Kos De Mansion on the local server

[capstone.southneuhof.tech](https://capstone.southneuhof.tech) runs from
`/home/muslik/projects/asah-capstone`. Cloudflare Tunnel sends requests to
Nginx on `127.0.0.1:25182`. Nginx serves the web build and forwards `/api/`
requests to the local API on `127.0.0.1:25180`.

Use the existing `muslik` account and its systemd user services.
The `capstone-dev-` service names refer to the live site.
The local API launcher, `.local/capstone-dev/serve.mjs`, imports
`apps/api/vercel.mjs` only to mount the routes under `/api`.

## Update the app

The web builder and API watch this checkout. Changes can reach the live site
before you restart the services. The build replaces the API bundle,
so plan for a brief interruption.

1. Check the intended changes and the running services.

   ```sh
   cd /home/muslik/projects/asah-capstone
   git status --short --branch
   systemctl --user list-units --all 'capstone-dev-*.service'
   ```

2. Keep the host configuration in `.local/capstone-dev/`. The API reads
   `api.env` there. Both `APP_ORIGIN` and `BETTER_AUTH_URL` must match
   `https://capstone.southneuhof.tech`. Keep credentials out of Git.
   Do not reset or seed the live database. Before deploying a schema change, inspect the pending migrations, back up the release database, and run the migration with the verified release environment. The web builder and API watcher do not migrate the database.

3. Install the locked dependencies and build the workspace with Node.js 24.
   Stop if a command fails.

   ```sh
   pnpm install --frozen-lockfile
   pnpm build
   test -s apps/api/dist/application.mjs
   ```

4. Restart the API and check its response. Then restart the web builder.

   ```sh
   systemctl --user restart capstone-dev-api.service
   curl --fail --silent --show-error --retry 10 --retry-connrefused --retry-delay 1 http://127.0.0.1:25180/api/health
   systemctl --user restart capstone-dev-web.service
   journalctl --user -u capstone-dev-web.service -n 10 -f
   ```

5. Wait for Vite to report a successful build. Press Ctrl+C to leave the log.
   Nginx serves `.local/capstone-dev/web-build/`. The workspace build alone
   writes to `apps/web/dist/` and does not publish that directory.

## Verify the public site

Run these checks from the checkout root. All three hashes must match.

```sh
site=https://capstone.southneuhof.tech
sha256sum apps/web/dist/index.html .local/capstone-dev/web-build/index.html
curl -fsS "$site/" | sha256sum
curl -fsS "$site/api/health"
curl -si "$site/api/me"
```

Expect `{"ok":true}` from the health check. Without a session cookie,
`/api/me` must return HTTP 401 and a JSON error. Open the site in a private
window. Sign in, reload the dashboard, open the room list, and sign out.

## Troubleshoot a failed session check

- **HTML instead of JSON.** Check the request path in the browser.
  Nginx serves the app page for `/me`. The browser must request `/api/me`.
  If the two local hashes differ, check the web builder log. If only the
  public hash differs, check the gateway and tunnel.
- **HTTP 502.** Check the API directly on port 25180. A running file watcher
  can have a failed API process. If the log reports a missing
  `apps/api/dist/application.mjs`, finish the build and restart the API.
- **Local API works but the public check fails.** Check the Nginx gateway
  and the tunnel. Their configuration files are `nginx.conf` and `tunnel.yml`
  in `.local/capstone-dev/`.

```sh
journalctl --user -u capstone-dev-api.service -u capstone-dev-web.service -n 60 --no-pager
curl -fsS -H 'Host: capstone.southneuhof.tech' http://127.0.0.1:25182/api/health
systemctl --user status capstone-dev-gateway.service capstone-dev-tunnel.service
```

## Check supporting services

- `capstone-dev-db.service` runs PostgreSQL. `capstone-dev-storage.service`
  runs MinIO. `capstone-dev-model.service` runs the tenant assessment model and the intent classifier. FastAPI listens on loopback and the app backend calls it with a service token. The former public model hostname is retired.
- `.local/capstone-dev/serve.mjs` starts the [background worker](../apps/api/src/background-jobs.ts).
  It runs at startup and every minute. It processes recurring activities,
  notifications, and tenant assessments. Do not add a second timer.
  Nginx blocks public requests to `/api/internal/jobs`.
- `CARTA_ADMIN_EMAIL` selects the notification owner unless
  `NOTIFICATION_OWNER_USER_ID` overrides it. Check `/api/notifications/list`
  in the owner's session. Push delivery also needs `WEB_PUSH_PUBLIC_KEY`,
  `WEB_PUSH_PRIVATE_KEY`, and `WEB_PUSH_SUBJECT`.
- Pi uses CloudflareOS. Keep its credentials on the server. For Workers AI
  and Vectorize, see the [knowledge maintenance guide](../apps/api/knowledge/README.md).

**Public access warning.** The internal test setup allows anyone who can reach
`/api/pi-tools` to call two read tools with the configured owner's permissions.
The endpoint does not check the caller's identity. Keep private workflow
documents on the API server.
