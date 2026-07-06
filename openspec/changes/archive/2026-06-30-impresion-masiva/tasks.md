# Tasks: Massive Taxpayer Code Printing (Impresión Masiva)

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | ~3,500–4,500 (50 new files) |
| 400-line budget risk | **High** |
| Chained PRs recommended | **Yes** |
| Suggested split | PR 1 → PR 2 → PR 3 → PR 4 |
| Delivery strategy | ask-on-risk |
| Chain strategy | stacked-to-main |

Decision needed before apply: Yes
Chained PRs recommended: Yes
Chain strategy: stacked-to-main
400-line budget risk: High

### Suggested Work Units

| Unit | Goal | Likely PR | Notes |
|------|------|-----------|-------|
| 1 | Foundation + Shared + DB schema + Backend infra boilerplate | PR 1 | ~15 files; main as base |
| 2 | Domain entities + Repositories + Use cases + PDF Engine | PR 2 | ~12 files; depends on PR 1 |
| 3 | Express API routes + Auth + SSE + Frontend pages | PR 3 | ~16 files; depends on PR 2 |
| 4 | Integration + Tests + Wiring | PR 4 | ~7 files; depends on PR 3 |

## Phase 1: Foundation

- [x] 1.1 Create `package.json` (npm workspaces: shared/backend/frontend) + `tsconfig.base.json` at monorepo root
- [x] 1.2 Scaffold `packages/shared/` (package.json, tsconfig.json, src/index.ts)
- [x] 1.3 Create shared types: `src/types/predial.ts`, `src/types/arbitrios.ts`, `src/types/print-job.ts`, `src/types/auth.ts`
- [x] 1.4 Generate DB migration `packages/backend/src/infrastructure/db/migrations/001_create_tables.sql` (PrintJob + PrintJobItem DDL)
- [x] 1.5 Create `packages/backend/src/infrastructure/db/connection.ts` (mssql pool config + singleton)
- [x] 1.6 Scaffold `packages/backend/` (package.json, tsconfig.json)
- [x] 1.7 Scaffold `packages/frontend/` (package.json, tsconfig.json, next.config.js, tailwind.config.ts)

## Phase 2: Backend Core (Clean Architecture)

- [x] 2.1 Create domain entities: `entities/PredialRow.ts`, `entities/ArbitriosRow.ts`
- [x] 2.2 Create repository interfaces: `repositories/IPredialRepository.ts`, `repositories/IArbitriosRepository.ts`, `repositories/IPrintJobRepository.ts`
- [x] 2.3 Implement SP repos: `repositories/PredialRepository.ts`, `repositories/ArbitriosRepository.ts`, `repositories/PrintJobRepository.ts` (mssql queries → toDomain())
- [x] 2.4 Create use cases: `use-cases/PrintPredialUseCase.ts`, `use-cases/PrintArbitriosUseCase.ts`, `use-cases/GetPrintHistoryUseCase.ts`
- [x] 2.5 Implement SSE event bus: `sse/ProgressEventBus.ts` (EventEmitter, per-job channels)

## Phase 3: PDF Engine

- [x] 3.1 Create base PDF layouts: `pdf/templates/base/A4Layout.tsx`, `pdf/templates/base/A5Layout.tsx`
- [x] 3.2 Create Predial templates: `pdf/templates/predial/Cara1.tsx`, `pdf/templates/predial/Cara2.tsx`
- [x] 3.3 Create Arbitrios template: `pdf/templates/arbitrios/Template.tsx`
- [x] 3.4 Implement `pdf/renderer.ts` (render @react-pdf to buffer, @react-pdf Document multi-page merge)
- [x] 3.5 Bundle Noto Sans fonts under `pdf/fonts/`

## Phase 4: Backend API

- [x] 4.1 Create `app.ts` (Express app bootstrap, JSON parser, CORS, error handler)
- [x] 4.2 Create `server.ts` (listen, graceful shutdown)
- [x] 4.3 Implement JWT auth middleware: `middleware/auth.ts` (Bearer token verify, req.user inject)
- [x] 4.4 Implement error handler middleware: `middleware/error-handler.ts`
- [x] 4.5 Create auth routes: `routes/auth.ts` (POST login/logout, JWT issue)
- [x] 4.6 Create print routes: `routes/print.ts` (POST predial/arbitrios, GET progress, GET download)
- [x] 4.7 Create history route: `routes/history.ts` (GET paginated PrintJob list)

## Phase 5: Frontend

- [x] 5.1 Create `app/layout.tsx` (shadcn layout, SessionProvider wrapper)
- [x] 5.2 Create `app/login/page.tsx` (Card + Form: username/password)
- [x] 5.3 Create `app/dashboard/page.tsx` (NavMenu linking to predial/arbitrios/history)
- [x] 5.4 Create `app/predial/page.tsx` (PrintRangeForm + ProgressBar)
- [x] 5.5 Create `app/arbitrios/page.tsx` (PrintRangeForm + ProgressBar)
- [x] 5.6 Create `app/history/page.tsx` (HistoryTable with pagination)
- [x] 5.7 Build shared components: `PrintRangeForm.tsx`, `ProgressBar.tsx`, `HistoryTable.tsx`, `NavMenu.tsx`
- [x] 5.8 Create `lib/api.ts` (fetch wrappers for all endpoints) and `lib/auth.ts` (next-auth config with CredentialsProvider)

## Phase 6: Integration & Testing

- [x] 6.1 Add Vitest + supertest to backend package.json; create `vitest.config.ts`
- [x] 6.2 Unit tests: use cases with mocked repos (PrintPredialUseCase, PrintArbitriosUseCase, GetPrintHistoryUseCase)
- [x] 6.3 Unit tests: PDF templates (buffer snapshot for Cara1, Cara2, Arbitrios)
- [x] 6.4 Integration tests: auth routes (login/401/400 scenarios from REQ-AUTH-1/2/3)
- [x] 6.5 Integration tests: print routes (successful job, empty range, missing auth from REQ-PRD/ARB)
- [x] 6.6 Integration tests: history route (paginated list, empty state from REQ-HIST-1)
- [x] 6.7 Wire SSE frontend-to-backend: verify ProgressBar receives events from ProgressEventBus
