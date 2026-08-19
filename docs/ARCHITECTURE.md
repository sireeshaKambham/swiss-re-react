# Architecture

Technical architecture for the ABC Insurance Claims Portal case study.

## System context

```mermaid
flowchart TB
  subgraph browser [Browser]
    UI[React SPA]
    RQ[TanStack Query]
    PDF[PDF.js]
    UI --> RQ
    UI --> PDF
  end

  subgraph dev [Development only]
    MSW[MSW Service Worker]
  end

  subgraph stores [In-memory stores]
    Claims[(claimsStore\n20k claims)]
    Docs[(documentsStore)]
    Anno[(annotationsStore)]
    Jobs[(jobsStore)]
  end

  RQ -->|fetch + X-Role| MSW
  MSW --> Claims
  MSW --> Docs
  MSW --> Anno
  MSW --> Jobs
  PDF -->|sample PDF| Static["/sample-docs/sample.pdf"]
```

In production (`import.meta.env.PROD`), MSW is not started. The same `fetch` calls would target a real API implementing the contract below.

## Application layers

```mermaid
flowchart LR
  subgraph presentation [Presentation]
    Pages[Pages / Features]
    Shell[AppShell + Layout]
    SharedUI[Shared UI]
  end

  subgraph state [State]
    URL[URL search params]
    RQ2[React Query cache]
    Auth[Auth context]
  end

  subgraph data [Data access]
    Client[apiClient]
    Handlers[MSW handlers]
  end

  Pages --> Shell
  Pages --> SharedUI
  Pages --> URL
  Pages --> RQ2
  Pages --> Auth
  RQ2 --> Client
  Client --> Handlers
  Auth -->|X-Role via ApiRoleSync| Client
```

### Routing

| Path | Component | Purpose |
|------|-----------|---------|
| `/` | redirect | → `/claims` |
| `/claims` | `ClaimsListPage` | KPI cards + claims grid |
| `/claims/:claimId/workspace` | `DocumentWorkspacePage` | Document list + viewer |

Grid state (`page`, `search`, `sortBy`, `sortDir`) lives in the URL. Workspace navigation appends `?returnTo=` so back links restore the grid.

### Provider tree

```
QueryClientProvider
└── AuthProvider
    └── ToastProvider
        └── BrowserRouter
            ├── ApiRoleSync
            └── AppRoutes
```

## Claims grid data flow

```mermaid
sequenceDiagram
  participant User
  participant Grid as ClaimsTableSection
  participant URL as URL params
  participant RQ as useClaimsQuery
  participant API as MSW /api/claims

  User->>Grid: type search / change page
  Grid->>URL: update searchParams
  URL->>RQ: new queryKey
  RQ->>API: GET /api/claims?page=&search=&sortBy=
  API-->>RQ: { data, total, page, pageSize }
  RQ-->>Grid: render 8 rows
```

Mutations (`PATCH`, `DELETE`) invalidate `queryKeys.claims.all`, refreshing list and stats.

## Document viewer data flow

```mermaid
sequenceDiagram
  participant User
  participant Viewer as DocumentViewer
  participant API as MSW
  participant Cache as pageCache LRU
  participant PDF as PDF.js

  User->>Viewer: select page N
  Viewer->>Cache: getCachedPageImage?
  alt cache hit
    Cache-->>Viewer: data URL
  else cache miss
    Viewer->>API: GET /pages/N (simulated delay)
    API-->>Viewer: { pdfSourceUrl }
    Viewer->>PDF: getPage + render to canvas
    PDF-->>Viewer: PNG data URL
    Viewer->>Cache: set (max 5 entries)
  end
  Viewer-->>User: display page + annotations
```

In-flight loads use `AbortController`. Switching documents clears that document’s cache and destroys the PDF.js proxy.

## Async document jobs

Split and merge return a `jobId` immediately. The client polls `GET /api/jobs/:id` every 500 ms until status is `completed`, `failed`, or `cancelled`. MSW advances progress on each poll and completes work in a `setTimeout` callback.

```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> running: first poll
  running --> running: progress updates
  running --> completed: job finishes
  running --> cancelled: user cancel
  running --> failed: error
  completed --> [*]
  cancelled --> [*]
  failed --> [*]
```

## API contract

All authenticated requests include header:

```
X-Role: viewer | adjuster | admin
```

Missing or unauthorized roles receive **403** `{ "message": "Forbidden" }`.

### Claims

| Method | Path | Permission | Description |
|--------|------|------------|-------------|
| GET | `/api/claims/stats` | — | KPI totals |
| GET | `/api/claims` | `claims:read` | Paginated list |
| GET | `/api/claims/:id` | `claims:read` | Claim detail + document count |
| GET | `/api/claims/:id/documents` | `documents:read` | Documents for claim |
| PATCH | `/api/claims/:id` | `claims:edit` | Update status and/or assignee |
| DELETE | `/api/claims/:id` | `claims:delete` | Remove claim |

**List query params:** `page`, `pageSize` (default 8), `sortBy` (`createdAt` \| `claimantName` \| `status`), `sortDir` (`asc` \| `desc`), `search`, `status`.

**List response:**

```json
{
  "data": [ { "id", "claimantName", "channel", "claimId", "assignee", "region", "status", "createdAt" } ],
  "total": 20000,
  "page": 1,
  "pageSize": 8
}
```

### Documents

| Method | Path | Permission | Description |
|--------|------|------------|-------------|
| GET | `/api/documents/:id/metadata` | `documents:read` | Document metadata |
| GET | `/api/documents/:id/pages/:pageNum` | `documents:read` | Page fetch (simulated latency) |
| GET | `/api/documents/:id/annotations` | `documents:read` | List annotations (`?pageNum=` optional) |
| POST | `/api/documents/:id/annotations` | `documents:annotate` | Create annotation |
| DELETE | `/api/documents/:id/pages/:pageNum` | `documents:split` | Delete one page |
| POST | `/api/documents/:id/split` | `documents:split` | Start split job |
| POST | `/api/documents/merge` | `documents:merge` | Start merge job |

**Page response:**

```json
{
  "pageNum": 1,
  "totalPages": 312,
  "pdfSourceUrl": "/sample-docs/sample.pdf"
}
```

**Split body:** `{ "startPage": number, "endPage": number }` → `{ "jobId": string }`

**Merge body:** `{ "documentIds": string[] }` → `{ "jobId": string }`

### Jobs

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/jobs/:id` | Poll status and progress |
| POST | `/api/jobs/:id/cancel` | Cancel running job |

**Job response:**

```json
{
  "id": "job-…",
  "type": "split" | "merge",
  "status": "pending" | "running" | "completed" | "failed" | "cancelled",
  "progress": 0,
  "result": { "newDocumentId": "…", "message": "…" },
  "error": null
}
```

## React Query cache keys

Defined in `src/shared/api/queryKeys.ts`:

| Key | Used for |
|-----|----------|
| `['claims', 'list', params]` | Paginated grid |
| `['claims', 'stats']` | KPI cards |
| `['claims', 'detail', id]` | Workspace claim strip |
| `['claims', 'documents', id]` | Document list |
| `['documents', 'metadata', id]` | Viewer metadata |
| `['documents', 'annotations', id, pageNum]` | Page annotations |
| `['jobs', id]` | Job polling |

**Defaults:** `staleTime: 10s`, `gcTime: 5min`, `retry: 1`, `refetchOnWindowFocus: false`.

**Invalidation rules:**

- Claim mutations → `claims.all`
- Delete page → metadata update + `claims.all` + annotation queries for document
- Job complete → workspace refetch via `onDocumentsChanged`

## Document viewer memory budget

| Resource | Limit | Mechanism |
|----------|-------|-----------|
| Rendered page images | **5 pages** | LRU in `pageCache.ts` |
| PDF.js document proxy | **1 per open document** | Single `PDFDocumentProxy` ref; `cleanup()` on switch/unmount |
| DOM | 1 visible page `<img>` | Previous page image released when cache evicts |
| Network | 1 active page fetch | `AbortController` per load; token guards stale responses |

**Rough upper bound (demo):** 5 canvas-derived PNG data URLs at ~1–3 MB each ≈ **5–15 MB** for page cache, plus one PDF.js worker and document parse. This is intentional — real production would use tile rendering, object URLs with revocation, or server-side thumbnails instead of retaining PNG data URLs.

**Simulated file sizes:** Document metadata reports 100 MB–1 GB. MSW adds delay proportional to `sizeBytes` on page fetch to mimic network cost without transferring full files.

## Error handling

| Area | Strategy |
|------|----------|
| Grid fetch error | Inline message + Retry button |
| Viewer page error | Inline error + Retry load |
| Render crash | `ErrorBoundary` on grid and viewer with reset |
| Mutations | Toast success/error notifications |
| 403 from API | Thrown as Error with message from MSW |

## Security notes (demo scope)

- Role is client-selected and sent as a header — suitable for demo only.
- A production system would use signed tokens, server session, and permission checks on every endpoint.
- MSW handlers demonstrate the **expected** server-side enforcement pattern via `assertPermission`.
