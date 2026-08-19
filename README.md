# ABC Insurance — Claims Portal

Senior UI Engineering case study: a React claims portal rebuilt to match a CRM Dashboard Figma mock, with server-style data operations for 20,000+ claims and lazy-loaded document viewing for large PDFs.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). MSW intercepts API calls in development — no backend required.

```bash
npm run build    # production build
npm run preview  # preview production build
```

## Demo roles

Use the **profile dropdown** in the sidebar (bottom) to switch roles. The selected role is sent on every API request via the `X-Role` header and enforced by MSW handlers.

| Role | Claims | Documents |
|------|--------|-----------|
| **Viewer** | Read list & detail | Read, view pages |
| **Claims Adjuster** | Read, edit status, assign | Read, annotate |
| **Administrator** | All claim actions incl. delete | All document ops incl. split, merge, delete page |

Default role on load: **Claims Adjuster** (user “Evano”).

### Suggested walkthrough

1. **Landing page** — browse paginated claims, search, sort, inspect KPI cards.
2. **Row click** — open the document workspace for a claim (grid filters persist in the URL).
3. **Viewer** — page through a simulated large PDF; watch progress and latency.
4. **Annotate** — toggle annotate mode, click the page, add a comment (adjuster/admin).
5. **Split / merge** — open operations panel (admin), start a job, watch polling progress.
6. **RBAC** — switch to Viewer and confirm row actions and document ops are disabled or return 403.

## Assumptions

| Area | Assumption |
|------|------------|
| Deliverable | Working React SPA + submission documentation |
| Backend | Mocked with **MSW**; handlers mirror a REST API contract |
| Data volume | **20,000** claims generated in memory at startup |
| Documents | Metadata reports 100 MB–1 GB; pages fetched individually with simulated latency |
| Design source | Provided Figma CRM “Customers List” mock mapped to insurance domain |
| Auth | Mock user + role switcher for demo (no login flow) |
| PDF content | Single sample PDF (`public/sample-docs/sample.pdf`) reused for all pages |
| Production | MSW disabled; app expects a real API at the same paths in production |

## Design decisions (Figma mapping)

The mock defines the **claims landing page**. CRM labels were mapped to insurance semantics:

| Figma (mock) | Implementation |
|--------------|----------------|
| Customers (nav) | **Claims** (active nav item) |
| Hello Evano | Hello `{user.name}` |
| Total Customers | **Total Claims** (20,000+) |
| Members | **Open Claims** |
| Active Now | **In Review Now** |
| All Customers | **All Claims** |
| Active Members | **Active Queue** |
| Customer Name | Claimant Name |
| Company | Channel (Email, SFTP, Portal) |
| Phone Number | Claim ID |
| Email | Assignee |
| Country | Region |
| Status pills | Open / Pending / Closed / Rejected |
| Pagination footer | Showing `{from}`–`{to}` of `{total}` entries |
| Sort by: Newest | Newest / Oldest / Status |
| Row click (implied) | Opens document workspace |

The **document workspace** is a new screen (not in the mock) but reuses the same sidebar, header, and design tokens.

See [docs/DESIGN.md](docs/DESIGN.md) for tokens, component mapping, and intentional deviations.

## Architecture overview

```
App (QueryClient, Auth, Toast, Router)
├── /claims                    → ClaimsListPage (KPI cards + server-paginated grid)
└── /claims/:id/workspace      → DocumentWorkspacePage
      ├── DocumentListPanel
      └── DocumentViewer (PDF.js, annotations, split/merge jobs)
```

- **Feature folders** under `src/features/` (auth, claims, documents)
- **Layout shell** in `src/layout/` + `src/app/AppShell.tsx`
- **Shared UI** in `src/shared/ui/` (pagination, search, toasts, error boundaries)
- **MSW** in `src/mocks/` — source of truth for RBAC and data mutations in dev

Full diagrams, API contract, and viewer memory budget: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Performance strategy

| Concern | Approach |
|---------|----------|
| 20k+ claims | Server-side pagination, sort, and search (only 8 rows per request) |
| Grid state | URL query params — shareable links, back navigation restores filters |
| Search | 300 ms debounce before API call |
| Large PDFs | Page/chunk API + PDF.js renders one page at a time |
| Memory | LRU page image cache capped at **5 pages** per document |
| Network | AbortController cancels in-flight page loads on navigation |
| Caching | React Query with `staleTime` / `keepPreviousData` for smooth pagination |

## RBAC enforcement

Permissions are defined in `src/features/auth/permissions.ts`. Enforcement happens at two layers:

1. **UI** — `PermissionGate` disables buttons; toolbar hides unavailable ops.
2. **API (MSW)** — every handler calls `assertPermission(request, permission)` and returns **403** if the `X-Role` header lacks access.

The frontend `apiClient` attaches `X-Role` from the current auth context (`ApiRoleSync` keeps it in sync). MSW is the authoritative gate in this demo — a real backend would apply the same rules server-side.

## Trade-offs

| Decision | Choice | Alternative rejected | Reason |
|----------|--------|---------------------|--------|
| Landing UI | Match Figma mock closely | Generic component library table | Case study provides UX standards |
| Grid paging | Server pagination (8 rows/page) | Client-side filter of 20k rows | Keeps DOM and memory small |
| Row virtualization | Plain `<table>` (8 rows) | TanStack Virtual full grid | Page size is tiny; server paging is the real scale lever |
| Sort / filter | Server-side | Client-side | 20k rows too heavy in browser |
| Page size | 8 (mock fidelity) | 50 | Visual match; API still scales |
| Split / merge | Async server jobs + polling | Client-side PDF manipulation | 1 GB files cannot run fully in browser |
| Styling | CSS tokens + modules | Full UI kit | Lighter bundle, precise Figma control |
| PDF bytes | One shared sample PDF | Per-document binary storage | Demo focus is lazy page UX, not storage |
| MSW scope | Dev only | Prod mock | Production build is API-ready |

## Screenshots

Capture these while running `npm run dev` and save under `docs/screenshots/`:

| File | Description |
|------|-------------|
| `landing-page.png` | Claims list with KPI cards, table, pagination |
| `workspace.png` | Document workspace with viewer and thumbnails |
| `split-merge-job.png` | Job progress modal (admin role) |

See [docs/screenshots/README.md](docs/screenshots/README.md) for capture notes.

## Project structure

```
src/
├── app/           Routes, AppShell, API role sync
├── features/
│   ├── auth/      Roles, PermissionGate, AuthProvider
│   ├── claims/    Grid, KPI data, URL params, mutations
│   └── documents/ Viewer, annotations, split/merge, workspace
├── layout/        Sidebar, PageHeader, KpiCards
├── mocks/         MSW handlers + in-memory stores
├── shared/        apiClient, queryKeys, hooks, UI primitives
└── styles/        Design tokens + global CSS
```

## Tech stack

- React 19, TypeScript, Vite
- React Router 7
- TanStack Query 5
- MSW 2
- PDF.js (`pdfjs-dist`)
- CSS Modules + design tokens (no UI kit)

## License

Private case study submission — not for redistribution.
