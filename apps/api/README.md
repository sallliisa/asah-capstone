# API

## Environment

Run `pnpm setup:local` from the repository root, then configure the database
and auth settings in the created files. `apps/api/.env` holds development,
`apps/api/.env.test` holds the isolated Vitest target, and `apps/api/.env.e2e`
holds E2E database and bucket overrides. Check readiness with
`pnpm module:preflight -- --needs api,test,browser,storage`. The API trusts `APP_ORIGIN` only. Change `API_PORT` and the related API URLs only in `apps/api/.env`; the sample values in `.env.example` are templates. The database is `carta`, admin seed via `CARTA_ADMIN_EMAIL` and `CARTA_ADMIN_PASSWORD`.

## Development

Run `pnpm dev:api` at the repository root to build Sprindle and start the API.
Route changes regenerate the manifest and types before the server restarts.

Run `pnpm module:sync` after a contract change. It builds the OpenAPI 3.1
document at `apps/api/.carta/openapi.json` and updates the web types.
See the [Carta HTTP wire protocol](../../docs/architecture/carta-wire-protocol.md).

## Explore the API

1. Open the public [Swagger UI](https://capstone.southneuhof.tech/api/docs).
2. Expand an operation and select **Try it out**.
3. Enter the parameters and select **Execute**.
4. For protected operations, sign in to the [hosted web app](https://capstone.southneuhof.tech) in another tab using the test accounts in the [root README](../../README.md#try-the-app).

The reference uses your current session cookie. Anyone can open the reference. API permissions apply to each request. With the owner account, `GET /rooms/list` returns rooms. With the occupant account, it returns HTTP 403. Use a sample database when you try write operations.
The [public OpenAPI JSON](https://capstone.southneuhof.tech/api/openapi.json) is available without login.

When you run the API separately, use `/docs` and `/openapi.json` on the API
origin. Sign-in routes use `/api/auth/*` in both setups.

`src/routes/` is the API route source. Group related route files in folders.

The public `/pi-tools` endpoint uses the configured owner's permissions.
Anyone who can reach this endpoint can read owner data. See the
[deployment guide](../../deploy/README.md) before you expose this service.
The `/internal/jobs` endpoint requires the bearer token in `JOB_SECRET`.

## Direct S3/MinIO uploads

The API can issue an authenticated, short-lived `PUT` URL. The API does not
receive the file bytes.

Configure these variables in `.env`:

```text
S3_ENDPOINT
S3_BUCKET
S3_ACCESS_KEY
S3_SECRET_KEY
```

Request a URL:

```sh
curl -c cookies.txt -b cookies.txt -X POST "$API_URL/api/auth/sign-in/email" \
  -H 'Content-Type: application/json' \
  --data '{"email":"admin@example.com","password":"demo-password"}'

curl -c cookies.txt -b cookies.txt -X POST "$API_URL/files/presigned-url" \
  -H 'Content-Type: application/json' \
  --data '{"filename":"sample.txt","contentType":"text/plain","size":12}'
```

Copy `data.uploadUrl` from the response, then upload the file directly to
MinIO with the returned `Content-Type` header:

```sh
curl -X PUT '<paste-data.uploadUrl-here>' \
  -H 'Content-Type: text/plain' \
  --upload-file ./sample.txt
```

The response includes `data.downloadUrl`, a stable authenticated API URL for
displaying the object. The API creates a short-lived MinIO `GET` signature when
the browser opens that URL. The API does not store file metadata.

List objects under the application prefix:

```sh
curl -b cookies.txt "$API_URL/files?prefix=uploads/"
```

Delete an object with its server-generated key:

```sh
curl -b cookies.txt -X DELETE "$API_URL/files/object" \
  -H 'Content-Type: application/json' \
  --data '{"key":"uploads/<object-key>"}'
```

`S3_ENDPOINT` must be reachable by the browser that performs the `PUT`. The
MinIO bucket CORS policy must allow `PUT` from the browser origin and allow the
signed request headers, including `Content-Type`.

HTTP routes use files. A `+server.ts` file exports named HTTP methods. The
nearest `+scope.ts` supplies shared context, access, and an entity. Group
directories in parentheses do not add a URL segment.

```ts
import { defineRoute } from '@southneuhof/sprindle'

export const GET = defineRoute({
  action: () => ({ ok: true }),
})
```

Declare each resource entity in the nearest `+scope.ts`. Keep its table in
a `*.table.ts` file. The generated `./$types` module provides the scope and
path parameter types for each route.
