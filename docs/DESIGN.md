# Design system

Design reference for mapping the Figma CRM Dashboard mock to the ABC Insurance Claims Portal.

## Source mock

The case study provides a **CRM Dashboard — Customers List** Figma frame. That frame defines:

- Sidebar with icon rail, nav items, upgrade card, profile
- Page header with greeting and global search
- Three KPI stat cards
- White card container with table title, search, sort, data grid, pagination footer

The document workspace is **not** in the mock. It extends the same shell (sidebar + header) and reuses tokens so the app feels like one product.

## Design tokens

All tokens live in `src/styles/tokens.css`.

### Colors

| Token | Value | Usage |
|-------|-------|-------|
| `--color-primary` | `#5932EA` | Active nav, pagination active, primary buttons |
| `--color-primary-light` | `#EDE9FE` | Focus rings, row focus tint |
| `--color-primary-gradient-start` | `#5932EA` | Upgrade card gradient |
| `--color-primary-gradient-end` | `#E040FB` | Upgrade card gradient |
| `--color-bg-page` | `#FAFBFC` | Page background |
| `--color-bg-card` | `#FFFFFF` | Cards, table wrapper, toasts |
| `--color-bg-sidebar` | `#FFFFFF` | Sidebar surface |
| `--color-text-primary` | `#000000` | Headings, table cell text |
| `--color-text-secondary` | `#9197B3` | Subtitles, column headers, KPI labels |
| `--color-text-muted` | `#B5B7C0` | Pagination inactive, chevrons |
| `--color-text-nav` | `#9197B3` | Inactive nav items |
| `--color-text-nav-active` | `#FFFFFF` | Active nav label |
| `--color-success` | `#00AC4F` | Positive KPI trend |
| `--color-success-bg` | `rgba(22, 192, 152, 0.38)` | Open status badge |
| `--color-success-text` | `#008767` | Open status text |
| `--color-danger` | `#DF0404` | Delete actions, error text |
| `--color-danger-bg` | `#FFC5C5` | Rejected status badge |
| `--color-danger-text` | `#DF0404` | Rejected status text |
| `--color-warning-bg` | `#FFF4DE` | Pending status badge |
| `--color-warning-text` | `#D99000` | Pending status text |
| `--color-neutral-bg` | `#F2F2F2` | Closed status badge |
| `--color-neutral-text` | `#595959` | Closed status text |
| `--color-border` | `#EEEEEE` | General borders |
| `--color-border-light` | `#F0F0F0` | Table row dividers, pagination top border |

### Typography

| Token | Value |
|-------|-------|
| `--font-family` | `'Poppins', sans-serif` |

Loaded in `index.html` (weights 400, 500, 600, 700).

Typical usage:

| Element | Size | Weight |
|---------|------|--------|
| Section title (“All Claims”) | 22px | 600 |
| Table header cells | 14px | 500 |
| Table body cells | 14px | 500 |
| KPI value | 32px | 600 |
| Pagination info | 14px | 500 |

### Radius & elevation

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-card` | `20px` | KPI cards, claims table section |
| `--radius-input` | `10px` | Search inputs, sort select |
| `--radius-pill` | `4px` | Status badges |
| `--radius-nav` | `8px` | Nav item hover/active |
| `--radius-button` | `20px` | Sidebar CTA |
| `--shadow-card` | `0 10px 60px rgba(226,236,249,0.5)` | Card elevation |
| `--shadow-sidebar` | `0 4px 4px rgba(0,0,0,0.05)` | Sidebar subtle shadow |

Active pagination button adds `box-shadow: 0 2px 8px rgba(89, 50, 234, 0.35)` in `Pagination.module.css`.

### Layout

| Token | Value |
|-------|-------|
| `--sidebar-width` | `306px` |
| `--icon-rail-width` | `90px` |
| `--header-height` | `86px` |
| `--spacing-page` | `38px` |
| `--spacing-card` | `24px` |

## Component mapping (Figma → code)

| Figma element | React component | CSS module |
|---------------|-----------------|------------|
| Icon rail + sidebar | `Sidebar` | `layout/Sidebar.module.css` |
| “Hello Evano 👋” header | `PageHeader` | `layout/PageHeader.module.css` |
| Global search (header) | `SearchInput` (default variant) | `shared/ui/SearchInput.module.css` |
| KPI stat cards (×3) | `KpiCards` | `layout/KpiCards.module.css` |
| “All Customers” card shell | `ClaimsTableSection` | `features/claims/ClaimsTableSection.module.css` |
| Table search | `SearchInput` (`variant="table"`) | same |
| Sort dropdown | native `<select>` in `ClaimsTableSection` | `.sortSelect` |
| Data table | `ClaimsDataGrid` | `ClaimsTableSection.module.css` (table) + `ClaimsDataGrid.module.css` |
| Status pills | `StatusBadge` | `shared/ui/StatusBadge.module.css` |
| Row action icons | `RowActions` | `features/claims/RowActions.module.css` |
| Pagination footer | `Pagination` | `shared/ui/Pagination.module.css` |
| Page layout wrapper | `AppShell` | `app/AppShell.module.css` |

### Document workspace (extension)

| UI block | Component |
|----------|-----------|
| Breadcrumb + back | `WorkspaceBreadcrumb` in `ClaimSummaryStrip` |
| Claim metadata strip | `ClaimSummaryStrip` |
| Document list | `DocumentListPanel` |
| Viewer toolbar | `DocumentToolbar` |
| Thumbnail strip | `ThumbnailSidebar` |
| Page canvas + annotations | `DocumentViewer` + `AnnotationLayer` |
| Split / merge sheet | `SplitMergePanel` |
| Job progress overlay | `JobProgressModal` |

## Domain label mapping

| Mock label | App label |
|------------|-----------|
| Customers | Claims |
| Total Customers | Total Claims |
| Members | Open Claims |
| Active Now | In Review Now |
| All Customers | All Claims |
| Active Members | Active Queue |
| Customer Name | Claimant Name |
| Company | Channel |
| Phone Number | Claim ID |
| Email | Assignee |
| Country | Region |
| Active / Inactive | Open / Pending / Closed / Rejected |

## Intentional deviations

| Topic | Mock / spec | Implementation | Reason |
|-------|-------------|----------------|--------|
| Page size | Mock shows 8 rows | `CLAIMS_PAGE_SIZE = 8` | Visual fidelity |
| Total entries | Mock shows “256K” style | 20,000 claims | Case study data volume |
| Row virtualization | Plan mentioned virtual rows | Plain table, 8 DOM rows | Server pagination makes virtualization unnecessary at this page size |
| TanStack Table | Listed in dependencies | Not used for grid | v9 API churn; simple table sufficient |
| Document workspace | Not in Figma | New route, same shell | Required by case study |
| PDF bytes | 100 MB–1 GB per doc | Metadata only; one shared sample PDF | Demo focuses on lazy page UX |
| Row actions | Not visible in mock | Edit, Assign, Delete icons | Case study RBAC requirement |
| Auth | Not in mock | Profile dropdown role switcher | Demo RBAC without login |
| Global header search | Present in mock | Decorative (no handler) | Scope: table search is functional |
| Sidebar nav items | Dashboard, Product, etc. | Static labels; only Claims route active | Single-feature demo |

## Accessibility choices

- Table rows: `tabIndex={0}`, Enter/Space opens workspace, `aria-label` per row
- Sort: `aria-label="Sort claims"`
- Pagination: `<nav aria-label="Pagination">`, `aria-current="page"` on active page
- Status badges: `role="status"` + descriptive `aria-label`
- Toasts: `aria-live="polite"` region
- Focus: global `:focus-visible` ring using `--color-primary`

## CSS architecture

- **Global:** `src/styles/global.css` — reset, typography base, focus styles
- **Tokens:** `src/styles/tokens.css` — custom properties only
- **Modules:** co-located `*.module.css` per component
- **No CSS-in-JS, no utility framework** — keeps bundle small and Figma values explicit

## File checklist for design review

When comparing to Figma, verify these surfaces:

1. Sidebar width, active purple nav pill, upgrade gradient card
2. KPI card radius (20px), shadow, trend arrows
3. Table card padding (38px horizontal), header typography
4. Status pill colors and 4px radius
5. Pagination: muted inactive numbers, filled purple active page
6. Poppins font rendering at 14px table density
