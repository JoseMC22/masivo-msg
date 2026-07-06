# Design: Massive Taxpayer Code Printing (Impresión Masiva)

## Technical Approach

Three-package monorepo (`shared`/`backend`/`frontend`). Backend uses Clean Architecture folder boundaries (domain/application/infrastructure). Express API receives range requests, calls SPs via repository layer, maps to domain entities, renders @react-pdf templates per record, and merges into a single downloadable PDF via pdf-lib. **No concurrency locking** — each job tracks its own state independently via `PrintJob`/`PrintJobItem` tables. Progress via SSE. Auth via next-auth proxy (CredentialsProvider → JWT).

---

## Architecture Decisions

| Decision | Choice | Alternatives | Rationale |
|----------|--------|-------------|-----------|
| Monorepo | `packages/shared` + `backend` + `frontend` | Flat CA packages, single package | CA inside backend folder boundaries avoids over-splitting while keeping layers testable; shared package is SSOT for types |
| Concurrency | No blocking — independent jobs | Pessimistic locking, Redis queue | User explicitly rejected range locks. Each job tracks state in DB with no cross-job coordination |
| PDF engine | @react-pdf/renderer (server-side JSX) | Puppeteer, PDFKit, jsPDF | Already approved. Composable TSX templates, same language across all layers |
| Auth | next-auth CredentialsProvider → JWT middleware | Backend-only JWT | Approved. next-auth handles session/cookies/CSRF; backend validates JWT statelessly |
| PDF merge | In-memory buffers → pdf-lib concatenation | Disk-file merge, BlobProvider chain | No temp I/O. Each template renders to buffer, pdf-lib appends pages, final Blob streamed in response |
| Progress | SSE per job | Polling, WebSocket | Real-time, 1 EventSource per job, no polling overhead, no extra infra |
| State tracking | `PrintJob` + `PrintJobItem` tables | In-memory, Redis, files | Persisted audit trail for history; no ORM — raw mssql queries |

---

## Data Flow

```
User → Next.js → POST /api/print/{tipo} {desde, hasta}
  → Express (JWT verify) → PrintUseCase
    → INSERT PrintJob (IN_PROGRESS)
    → FOR EACH code in range:
        EXEC SP → rows → toDomain() → entity
        Render @react-pdf template(s) → buffer
        INSERT PrintJobItem
        SSE emit: {codigo, estado}
    → pdf-lib merge all buffers → single PDF blob
    → UPDATE PrintJob (COMPLETED, Cantidad, Errores)
  ← { jobId }
GET /api/print/{jobId}/progress  → SSE events
GET /api/print/{jobId}/download  → PDF stream
```

---

## API Endpoints

| Method | Path | Auth | Body/Query |
|--------|------|------|-----------|
| POST | `/api/auth/login` | No | `{ username, password }` → JWT |
| POST | `/api/auth/logout` | Yes | — |
| POST | `/api/print/predial` | Yes | `{ desde, hasta }` → `{ jobId }` |
| POST | `/api/print/arbitrios` | Yes | `{ desde, hasta }` → `{ jobId }` |
| GET | `/api/print/:jobId/progress` | Yes | SSE stream |
| GET | `/api/print/:jobId/download` | Yes | `Content-Type: application/pdf` |
| GET | `/api/print/history` | Yes | `?page&limit` → `PrintJob[]` |

---

## Database Schema

```sql
CREATE TABLE PrintJob (
  Id INT IDENTITY PRIMARY KEY,
  UserId INT NOT NULL,
  TipoImpuesto VARCHAR(20) NOT NULL,  -- 'PREDIAL' | 'ARBITRIOS'
  Desde INT NOT NULL,
  Hasta INT NOT NULL,
  Estado VARCHAR(20) NOT NULL DEFAULT 'PENDING',  -- PENDING,IN_PROGRESS,COMPLETED,FAILED
  Cantidad INT DEFAULT 0,
  Errores INT DEFAULT 0,
  CreatedAt DATETIME2 DEFAULT GETDATE(),
  CompletedAt DATETIME2 NULL
);
CREATE TABLE PrintJobItem (
  Id INT IDENTITY PRIMARY KEY,
  PrintJobId INT NOT NULL FOREIGN KEY REFERENCES PrintJob(Id),
  CodigoContribuyente INT NOT NULL,
  Estado VARCHAR(20) NOT NULL DEFAULT 'PENDING',  -- PENDING,PROCESSING,COMPLETED,FAILED
  ErrorMessage NVARCHAR(500) NULL,
  PrintedAt DATETIME2 NULL
);
CREATE INDEX IX_PrintJob_UserDate ON PrintJob(UserId, CreatedAt DESC);
CREATE INDEX IX_PrintJobItem_Job ON PrintJobItem(PrintJobId);
```

No unique constraint on `CodigoContribuyente` — overlapping ranges are explicitly allowed.

---

## Component Tree (Frontend)

```
app/layout.tsx              — shadcn layout, SessionProvider
├── login/page.tsx          — shadcn Card + Form (username/password)
├── dashboard/page.tsx      — NavMenu linking to screens
├── predial/page.tsx        — PrintRangeForm + ProgressBar
├── arbitrios/page.tsx      — PrintRangeForm + ProgressBar
└── history/page.tsx        — HistoryTable (shadcn DataTable)
```

Shared components: `PrintRangeForm` (desde/hasta inputs, validation, submit), `ProgressBar` (SSE-connected progress indicator), `HistoryTable` (sortable, filterable by tax type).

---

## File Changes (All Create — Greenfield)

| Package | Files |
|---------|-------|
| root | `package.json`, `tsconfig.base.json` |
| `packages/shared/` | `package.json`, `tsconfig.json`, `src/index.ts`, `src/types/predial.ts`, `src/types/arbitrios.ts`, `src/types/print-job.ts`, `src/types/auth.ts` |
| `packages/backend/src/domain/` | `entities/PredialRow.ts`, `entities/ArbitriosRow.ts`, `repositories/IPredialRepository.ts`, `repositories/IArbitriosRepository.ts`, `repositories/IPrintJobRepository.ts` |
| `packages/backend/src/application/` | `use-cases/PrintPredialUseCase.ts`, `use-cases/PrintArbitriosUseCase.ts`, `use-cases/GetPrintHistoryUseCase.ts` |
| `packages/backend/src/infrastructure/` | `express/routes/auth.ts`, `express/routes/print.ts`, `express/routes/history.ts`, `express/middleware/auth.ts`, `express/middleware/error-handler.ts`, `repositories/PredialRepository.ts`, `repositories/ArbitriosRepository.ts`, `repositories/PrintJobRepository.ts`, `pdf/renderer.ts`, `pdf/templates/base/A4Layout.tsx`, `pdf/templates/base/A5Layout.tsx`, `pdf/templates/predial/Cara1.tsx`, `pdf/templates/predial/Cara2.tsx`, `pdf/templates/arbitrios/Template.tsx`, `sse/ProgressEventBus.ts`, `db/connection.ts`, `db/migrations/001_create_tables.sql` |
| `packages/backend/` | `package.json`, `tsconfig.json`, `src/app.ts`, `src/server.ts` |
| `packages/frontend/src/` | `app/layout.tsx`, `app/login/page.tsx`, `app/dashboard/page.tsx`, `app/predial/page.tsx`, `app/arbitrios/page.tsx`, `app/history/page.tsx`, `components/PrintRangeForm.tsx`, `components/ProgressBar.tsx`, `components/HistoryTable.tsx`, `components/NavMenu.tsx`, `lib/api.ts`, `lib/auth.ts` |
| `packages/frontend/` | `package.json`, `tsconfig.json`, `next.config.js`, `tailwind.config.ts` |

---

## Testing Strategy

| Layer | What | How |
|-------|------|-----|
| Unit — Use cases | PrintPredialUseCase, PrintArbitriosUseCase, GetPrintHistoryUseCase | Vitest + mocked repository interfaces |
| Unit — PDF templates | Cara1, Cara2, Arbitrios Template render output | Vitest + @react-pdf render-to-string or buffer snapshot |
| Integration — API | Auth, print, history routes | supertest + Express app + test DB |
| Integration — Repo | mssql SP calls | Test SQL Server instance with seed data |

**Note**: Testing infra must be bootstrapped first — recommend adding Vitest + supertest + a `test:db` setup script as the very first task.

---

## Open Questions

- **SP signatures**: What are the exact SP names and parameter contracts for Predial and Arbitrios? (TBD by DB team — repository layer isolates this)
- **PDF temp storage**: Propose in-memory for typical ranges (<1000 codes), with `os.tmpdir()` fallback for large jobs via a `TempFileManager` class
- **Fonts**: Propose bundled Noto Sans (SIL Open Font License) — works cross-platform, A4/A5 compatible. Bundle as static assets in `packages/backend/src/infrastructure/pdf/fonts/`
