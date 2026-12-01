# Frontend brief: URL shortener UI

You are building the Vue frontend for a URL shortener. The backend already exists and works.
Build against the contract below. Do not change the backend.

## Stack
- Vue 3 + Vite + TypeScript, `<script setup>` SFCs.
- Scaffold into this `frontend/` folder: `npm create vite@latest . -- --template vue-ts`.
- Use `fetch`. No axios, no state library, no UI kit unless asked. One page is enough, so no router.
- Dev server must run on **http://localhost:5173**. The backend's CORS only allows this origin.

## Backend
- Base URL: `http://localhost:8080`. Put it in `.env` as `VITE_API_URL=http://localhost:8080`.
- To start it: `cd ../backend && docker compose up -d && ./mvnw spring-boot:run`.
- All JSON is **snake_case**. Timestamps are ISO-8601 UTC strings.

## Endpoints
| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/api/v1/urls` | – | `200 UrlResponse[]` (newest first) | – |
| POST | `/api/v1/urls` | `UrlRequest` | `201 UrlResponse` | 400 |
| GET | `/api/v1/urls/{code}` | – | `200 UrlResponse` | 404 |
| PUT | `/api/v1/urls/{code}` | `UrlRequest` | `200 UrlResponse` | 400, 404 |
| DELETE | `/api/v1/urls/{code}` | – | `204` (no body) | 404 |
| GET | `/{code}` | – | `302` redirect to `original_url` | 404, 410 if expired |

`GET /{code}` is the public short link. The UI only displays and links to it (`short_url`); it never fetches it.

## DTOs (put these in `src/types/url.ts`)
```ts
export interface UrlRequest {
  original_url: string        // required, must start with http:// or https://, max 2048 chars
  expires_at?: string | null  // optional ISO-8601, must be in the future; null = never expires
}

export interface UrlResponse {
  url_id: string
  short_code: string          // 7 chars [0-9A-Za-z]; unique, use as the row key and in API paths
  short_url: string           // full short link, e.g. "http://localhost:8080/2GuvRKL"
  original_url: string
  click_count: number
  expires_at: string | null
  created_at: string
  updated_at: string | null
}

export interface ApiError {   // every non-2xx response with a body
  status: number
  title: string
  detail: string
  errors?: Record<string, string>  // only on validation failure, keyed by request field
}
```

Example validation error (400):
```json
{ "status": 400, "title": "Bad Request", "detail": "Invalid request content.",
  "errors": { "original_url": "must be an http(s) URL" } }
```
Example business error (400 / 404):
```json
{ "status": 400, "title": "Bad Request", "detail": "expires_at must be in the future" }
```

## Rules that matter for the UI
- **PUT replaces the whole link.** Always send both fields. Send `expires_at: null` to remove an expiry.
- **The short code cannot be edited.** Show it read-only in the edit form.
- **Errors:** if `errors` is present, show each message under the matching field (`errors.original_url`).
  Otherwise show `detail` as a general message.
- **Deleted links** disappear from the list and return 404 everywhere.
- **Expired links** still appear in the list. Mark a row expired when `expires_at` is before now.
- **The list has no paging.** Render the array as-is.
- Convert between `<input type="datetime-local">` (local time) and ISO UTC when sending and showing `expires_at`.

## What to build
1. **Create form:** `original_url` input plus an optional expiry. On success, add the new link to the top of the list and clear the form.
2. **Links table:** one row per `UrlResponse`, keyed by `short_code`. Columns:
   - short link (clickable `short_url`, opens in a new tab, with a **Copy** button)
   - original URL (truncated, full value in `title`)
   - clicks
   - expires (or "Never"; "Expired" badge when past)
   - created
   - actions: **Edit** and **Delete**
3. **Edit:** inline or modal form, prefilled from the row. On save, PUT and replace the row with the response.
4. **Delete:** use a native `confirm()`, then DELETE and remove the row on 204.
5. **States:** loading while the list loads, an empty state ("No links yet"), and an error banner if the backend is unreachable.

## Suggested files
```
src/types/url.ts        DTOs above
src/api/urls.ts         list, create, update, remove, get; throws ApiError on non-2xx
src/components/UrlForm.vue    used for create and edit (prop: initial UrlResponse | null)
src/components/UrlTable.vue
src/App.vue
```

## Done when
- `npm run dev` + backend running: you can create, see in the table, copy, edit (target + expiry), and delete a link.
- Submitting `ftp://x` shows "must be an http(s) URL" under the URL field.
- Clicking the short link opens the original site, and after a refresh the row's click count has gone up.
- `npm run build` passes with no type errors.
