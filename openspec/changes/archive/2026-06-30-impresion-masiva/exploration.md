# Exploration: impresion-masiva

## Current State

**Greenfield project** — no source code exists. The project directory (`D:\Masivo_MSG`) contains only:
- `.atl/` — OpenCode internal files (skill registry cache)
- `openspec/` — SDD configuration (`config.yaml`) and empty `specs/` + `changes/` dirs

Stack, architecture, and conventions are pre-approved via `openspec/config.yaml`:
- Express backend, Next.js + shadcn/ui frontend
- SQL Server via `mssql` (raw SP calls, no ORM)
- next-auth (credentials + JWT)
- @react-pdf/renderer (A4 + A5)
- Clean Architecture (domain/application/infrastructure/presentation)
- npm workspaces monorepo
- TypeScript throughout

No existing code, no tests, no CI/CD.

---

## Affected Areas

Since this is greenfield, these are the **prospective** files that each design decision will create:

| Area | Impact |
|------|--------|
| Monorepo root | `package.json` (workspaces config), `tsconfig.json`, `turbo.json` or similar |
| `packages/shared/` | Domain entity types, DTOs, enums (e.g. `Impuesto`, `EstadoImpresion`) |
| `packages/backend/` | Express API, SP callers, queue, auth middleware, PDF generation service |
| `packages/frontend/` | Next.js pages, shadcn components, next-auth config, PDF preview/download |
| Auth system | next-auth CredentialsProvider + backend JWT middleware — split between frontend/backend |
| Print job state | DB schema (printed-codes tracking), concurrency/locking |
| PDF templates | React-PDF component files for Predial (2 templates) and Arbitrios (1 template) |
| SP integration | Repository layer mapping raw rowset → domain entities |

---

## Approaches

### 1. Monorepo Layout

#### A) Flat workspaces — `packages/*` with three top-level dirs
```
masivo-msg/
├── package.json          (workspaces: ["packages/*"])
├── packages/
│   ├── shared/           (domain entities, DTOs, enums, constants)
│   ├── backend/          (Express app, SP calls, queue, PDF gen)
│   └── frontend/         (Next.js app, shadcn components, pages)
├── tsconfig.base.json
└── turbo.json
```

- **Pros**: Simple, standard npm workspaces layout, clear boundaries, easy `import from "@masivo-msg/shared"`
- **Cons**: Shared types can become a dumping ground without discipline
- **Effort**: Low

#### B) Domain-separated — `packages/{domain}/*` mirrors CA layers
```
masivo-msg/
├── packages/
│   ├── domain/           (pure entities, value objects, repository interfaces)
│   ├── application/      (use cases, port interfaces)
│   ├── infrastructure/   (Express routes, mssql repos, JWT impl, React-PDF)
│   └── web/              (Next.js frontend)
```

- **Pros**: Clean Architecture layers are physically separate packages — strict dependency inversion enforced by `package.json`
- **Cons**: Over-engineered for this project size; too many packages; every cross-layer import requires a package dependency; builds and linking get complex
- **Effort**: High

#### C) Hybrid — two packages + shared
```
masivo-msg/
├── packages/
│   ├── shared/           (domain entities, DTOs, enums)
│   ├── backend/          (CA folders INSIDE: src/domain/, src/application/, src/infrastructure/)
│   └── frontend/         (Next.js)
```

- **Pros**: Clean Architecture enforced at folder level inside backend (no extra package overhead); shared package is single source of truth for types; easy to navigate
- **Cons**: Dev discipline needed to not bypass CA boundaries within backend
- **Effort**: Medium

**Recommendation**: **C — Hybrid two-package layout**. Clean Architecture lives inside `backend/src/*` as folder boundaries (testable, decoupled), while `shared` is an actual npm package both backend and frontend consume. This avoids over-splitting while keeping CA discipline.

---

### 2. Multi-User Concurrency & Queue Strategy

#### A) In-process job queue (bull/bullmq with Redis)
- **Pros**: Production-grade, job persistence, retries, rate limiting, worker isolation
- **Cons**: Requires Redis infrastructure (overkill for this stage); adds operational complexity
- **Effort**: High

#### B) Database-backed status polling (no queue)
```
1. User requests range X–Y
2. SP marks codes as "printing" (transactional update)
3. Frontend polls backend for status
4. Backend queries DB: "which codes in X–Y are still pending?"
5. User sees live progress
```

- **Pros**: Zero additional infrastructure (just the SQL Server); atomic range locking via SP transactions; natural audit trail
- **Cons**: Polling creates load; no built-in retry/backoff; race condition risk if two users request overlapping ranges
- **Effort**: Medium

#### C) Pessimistic range locking + callback/SSE
```
1. User requests range X–Y
2. Backend calls sp_lock_range(X, Y, userId) — SP acquires a range lock or fails
3. If locked → SSE stream pushes progress updates per code
4. Frontend shows real-time progress via EventSource
```

- **Pros**: Real-time progress without polling; range isolation guaranteed at DB level; simple (no extra infra)
- **Cons**: SSE connections need management; browser limits on concurrent SSE; slightly more complex frontend
- **Effort**: Medium

**Recommendation**: **C — Pessimistic range locking + SSE**. Since the DB is SQL Server, we can use a `sp_taxpayer_print_queue` table with range-based locking using `sp_getapplock` (application locks) or a `range_lock` table with check constraints. SSE pushes progress without polling. No Redis needed. This is the sweet spot for a line-of-business app with concurrent users.

---

### 3. PDF Template Management

#### A) React-PDF components as JSX templates (render on server)
```
backend/src/infrastructure/pdf/
├── templates/
│   ├── base/
│   │   ├── A4Layout.tsx
│   │   └── A5Layout.tsx
│   ├── predial/
│   │   ├── Template1.tsx   (cara 1)
│   │   └── Template2.tsx   (cara 2)
│   └── arbitrios/
│       └── Template.tsx
├── renderer.ts            (wraps @react-pdf/renderer)
└── types.ts
```

- **Pros**: Type-safe templates; same language (TSX) for all layers; easy testing; React-PDF runs in Node.js just fine
- **Cons**: @react-pdf/renderer has some CSS quirks (flexbox-only layout); complex table designs can be tedious
- **Effort**: Medium

#### B) HTML → PDF via puppeteer/playwright (server-side)
- **Pros**: Full CSS support; precise pixel control; existing HTML knowledge applies
- **Effort**: High
- **Cons**: Heavy dependency (Chromium binary ~300MB); slower; more moving parts

#### C) Handlebars/Mustache + PDFKit or jsPDF
- **Pros**: Lighter than Chromium; well-known
- **Cons**: No component reuse; manual layout code; harder to maintain than JSX; no type safety

**Recommendation**: **A — React-PDF components as JSX**. Already approved in stack, runs server-side, component-based composition means the 2 Predial templates can share a base layout component for A4/A5. The other options would require revisiting the approved stack.

---

### 4. Auth Flow Architecture

#### A) next-auth proxy — frontend owns auth, backend trusts JWT
```
Frontend (Next.js):
  - next-auth CredentialsProvider
  - On login: POST /api/auth/login → backend returns JWT
  - next-auth stores JWT in session/ cookie
  - Every API call includes JWT in Authorization header

Backend (Express):
  - JWT middleware validates token on every request
  - No session management — purely stateless JWT validation
  - Secret shared via env var
```

- **Pros**: Clean separation; next-auth handles session rotation, CSRF, callbacks; backend is stateless and testable
- **Cons**: Two auth layers to configure; need to keep JWT secret in sync between apps
- **Effort**: Medium

#### B) Backend-only JWT — Express handles everything, frontend just stores token
- **Pros**: Single auth authority; simpler implementation
- **Cons**: Lose next-auth features (refresh handling, built-in providers); no OAuth upgrade path; more manual work
- **Effort**: Low

**Recommendation**: **A — next-auth proxy**. Already approved in stack, and next-auth's credential provider with JWT session strategy is a natural fit. The `shared` package will hold the JWT payload type so both sides validate the same shape.

---

### 5. SP Integration Pattern

```typescript
// shared/src/types/predial.ts
export interface PredialRow {
  contribuyenteId: number;
  codigoTributo: string;
  nombre: string;
  domicilio: string;
  partida: string;
  // ... mapped fields from SP result columns
}

// backend/src/infrastructure/repositories/PredialRepository.ts
import { ConnectionPool, IRecordSet } from 'mssql';

export class PredialRepository {
  constructor(private pool: ConnectionPool) {}

  async getByRango(desde: number, hasta: number): Promise<PredialRow[]> {
    const request = this.pool.request();
    request.input('Desde', desde);
    request.input('Hasta', hasta);
    const result = await request.execute('sp_predial_rango');
    return result.recordsets[0].map((row) => this.toDomain(row));
  }

  private toDomain(row: any): PredialRow {
    return { /* field mapping */ };
  }
}
```

- mssql returns `IRecordSet[]` — each element is a result set from the SP. For Predial (2 PDFs per row), the SP could return 2 result sets or a single set with enough columns for both templates.
- The repository layer maps raw rows to domain entities defined in `shared`. This is the **Interface Adapter** boundary in Clean Architecture terms.

**Effort**: Low-Medium per repository. Straightforward data mapping.

---

### 6. Print Job State and Double-Print Prevention

A `PrintJob` table handles state tracking:

```sql
CREATE TABLE PrintJob (
  Id INT IDENTITY PRIMARY KEY,
  UserId INT NOT NULL,
  TipoImpuesto VARCHAR(20) NOT NULL,  -- 'PREDIAL' | 'ARBITRIOS'
  Desde INT NOT NULL,
  Hasta INT NOT NULL,
  Estado VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- PENDING, IN_PROGRESS, COMPLETED, FAILED, PARTIAL
  CreatedAt DATETIME2 DEFAULT GETDATE(),
  CompletedAt DATETIME2 NULL
);

CREATE TABLE PrintJobItem (
  Id INT IDENTITY PRIMARY KEY,
  PrintJobId INT NOT NULL FOREIGN KEY REFERENCES PrintJob(Id),
  CodigoContribuyente INT NOT NULL,
  Estado VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- PENDING, PRINTING, PRINTED, FAILED
  PrintedAt DATETIME2 NULL,
  PrintedBy INT NULL
);

-- Unique constraint: prevent double-printing the same code + tax type
CREATE UNIQUE INDEX UX_Codigo_Tipo ON PrintJobItem(CodigoContribuyente, TipoImpuesto) 
  WHERE Estado = 'PRINTED';
```

Range locking via `sp_getapplock` with exclusive mode on the range-hash key prevents two users from claiming overlapping ranges concurrently.

**Effort**: Medium — requires careful transaction design and error handling.

---

### 7. PDF Generation Workflow (Server-Side)

```
Frontend                          Backend                          DB
   │                                │                               │
   │ POST /api/print/predial        │                               │
   │ { desde: 1001, hasta: 1050 }   │                               │
   │───────────────────────────────>│                               │
   │                                │ ── sp_lock_range(...) ───────>│
   │                                │ <── locked / conflict ───────│
   │                                │                               │
   │                                │ ┌─────────────────────────┐   │
   │                                │ │ For each code in range: │   │
   │                                │ │   SP to fetch row data  │   │
   │                                │ │   Render PDF via        │   │
   │                                │ │   @react-pdf/renderer   │   │
   │                                │ │   Stream PDF to S3/disk │   │
   │                                │ │   Update PrintJobItem   │   │
   │                                │ └─────────────────────────┘   │
   │ SSE: progress event            │                               │
   │<──────────────────────────────│                               │
   │                                │                               │
   │ GET /api/print/download/{id}   │                               │
   │───────────────────────────────>│                               │
   │ <── PDF stream ───────────────│                               │
```

The PDFs can be:
- Generated individually and merged via `@react-pdf/renderer`'s `<BlobProvider>` or `pdf()` API, then concatenated using a PDF-lib if multi-page-per-job needed
- Stored temporarily on disk (or in-memory for immediate download) with cleanup after download
- For predial (2 templates per row): render both templates and merge them into a single PDF per taxpayer, then merge all taxpayers into a single range PDF

**Effort**: High — PDF merging strategy needs careful design, especially for A4 vs A5 switching within the same document.

---

## Recommendation

| Decision | Chosen Approach | Rationale |
|----------|----------------|-----------|
| Monorepo layout | **C — Hybrid: shared + backend + frontend** | Clean Architecture inside backend, shared types package, no over-splitting |
| Concurrency | **C — Pessimistic range locking + SSE** | DB-native isolation, real-time progress, no Redis |
| PDF engine | **A — @react-pdf/renderer JSX** | Already approved, type-safe, composable templates |
| Auth architecture | **A — next-auth proxy** | Already approved, stateless backend, session management free |
| SP integration | **Repository pattern with mssql** | Clean mapping layer, no ORM, fits CA |
| Print job state | **PrintJob + PrintJobItem tables, filtered unique index** | Prevents double-printing at DB level, full audit trail |

---

## Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| SP contract changes (columns/names) before SP is finalized | High | Medium | Keep repository mapping as isolated layer — changes only affect `toDomain()` |
| @react-pdf/renderer rendering differences between dev/prod (font loading, flex quirks) | Medium | Medium | Test PDF output early, pin version, use custom fonts bundled in the app |
| Range locking race condition with `sp_getapplock` | Low | High | Thorough integration test with concurrent requests; use Serializable isolation level |
| SSE connection drop during long print jobs | Medium | Low | Implement reconnection logic in frontend; backend stores full job state so progress can resume |
| Font licensing for A4/A5 PDF rendering | Medium | Medium | Use open-source fonts (Liberation, Noto) for development; verify license for deployment |
| no testing infrastructure configured in openspec (all `false`) | High | High | **Critical gap**: add at least Vitest + supertest for unit/integration before writing production code |

---

## Ready for Proposal

**Yes** — exploration is complete. All key decisions have been compared with tradeoffs and clear recommendations. The orchestrator should proceed with `sdd-propose` to formalize scope, approach, and rollback plan.

Key open items to resolve in proposal:
1. Exact SP signatures (to be defined with DB team)
2. Temporary PDF storage strategy (disk vs S3 vs in-memory)
3. whether to bundle fonts or use system fonts
4. Testing framework selection (fill the gap in `config.yaml`)
