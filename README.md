# URL Shortener — Frontend

Vue 3 single-page app for creating and managing short links: create, list, copy, edit and delete,
with live click counts and expiry.

Backend: [url-shotener-backend](https://github.com/IainMosima/url-shotener-backend) (Spring Boot + Kotlin). Its API contract is in
[`BACKEND_API.md`](./BACKEND_API.md).

## Features
- Shorten a URL, with an optional expiry date
- Table of every link: short link with a copy button, original URL, clicks, expiry, created date
- Edit a link's target or expiry; the short code stays the same
- Delete with confirmation
- "Expired" badge on links past their expiry
- Validation errors shown under the matching field, other failures in a page banner
- Loading, empty and backend-unreachable states

## Stack
Vue 3 (`<script setup>`), TypeScript, Vite, Vitest. The only runtime dependency is `vue`. HTTP uses
native `fetch`.

## Quick start
Prerequisites: Node 20+, and the [backend](https://github.com/IainMosima/url-shotener-backend) running on `:8080`.

```bash
npm install
npm run dev        # http://localhost:5173
```

The dev server is pinned to port **5173** (`--strictPort`) because the backend's CORS only allows that origin.

## Configuration
`.env`:

```
VITE_API_URL=http://localhost:8080
```

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | Dev server on :5173 |
| `npm run build` | Type-check (`vue-tsc`) and production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm test` | Vitest unit tests |

## Structure
```
src/
├── main.ts, App.vue, main.css
├── views/UrlsView.vue              the page: form, table, error banner
├── components/url/
│   ├── UrlForm.vue                 create and edit form (same component)
│   ├── UrlTable.vue                list, loading and empty states
│   └── UrlRow.vue                  one link: copy, edit, delete
├── composables/
│   ├── useUrls.ts                  owns the list; create, update, remove, load
│   └── useRequest.ts               loading and error state around an async call
├── network/
│   ├── http.ts                     fetch wrapper: JSON, 204, errors → ApiError
│   ├── dto/url.dto.ts              UrlRequest, UrlResponse
│   ├── dto/common.dto.ts           ApiError + isApiError guard
│   ├── services/url.service.ts     list / get / create / update / remove
│   └── __tests__/http.spec.ts
└── utils/datetime.ts               datetime-local ↔ ISO UTC conversion
```

The data flow is component → `useUrls` → `urlService` → `http` → backend. Every non-2xx response or network
failure becomes a typed `ApiError` (`{ status, title, detail, errors? }`). Forms read `errors.original_url`
for field messages, and everything else shows `detail`.

## DTOs
```ts
interface UrlRequest {
  original_url: string          // http(s)://..., max 2048
  expires_at?: string | null    // ISO-8601 in the future; null = never
}

interface UrlResponse {
  url_id: string
  short_code: string            // e.g. "7lFvoD5"
  short_url: string             // e.g. "http://localhost:8080/7lFvoD5"
  original_url: string
  click_count: number
  expires_at: string | null
  created_at: string
  updated_at: string | null
}
```

## Try it
1. Paste `https://github.com/ps5-linux/ps5-linux-loader` and click shorten.
2. Click the new short link. It opens the GitHub repo in a new tab.
3. Refresh the page and the click count has gone up.
4. Edit the link to point at `…/releases`. The short code stays the same and now goes to the new target.
5. Delete it.
