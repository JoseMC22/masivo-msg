# Proposal: Massive Taxpayer Code Printing (Impresión Masiva)

## Intent

Provide authenticated users with a bulk printing system for taxpayer codes across two tax types (Predial and Arbitrios). Users enter a code range, the system fetches data via SP, renders PDF templates server-side, and produces a single merged PDF per range — with full audit history and no concurrency locking.

## Scope

### In Scope

- User authentication (login/logout) via next-auth credentials + JWT
- Predial screen: code range input, SP fetch, 2 PDF templates per taxpayer, single merged PDF per range, history tracked
- Arbitrios screen: code range input, SP fetch, 1 PDF template per taxpayer, single merged PDF per range, history tracked
- Print history audit log (user, range, quantity, errors, date/time, tax type)
- Concurrent printing without range blocking — multiple users print overlapping ranges simultaneously

### Out of Scope

- Manual per-code selection within a range (auto-prints all)
- PDF preview before download
- OAuth/social login providers
- Role-based permissions (all authenticated users have same access)
- Retry logic or queue management

## Capabilities

### New Capabilities

- `user-auth`: User login/logout with next-auth credentials + JWT. Only authenticated users can access the system.
- `predial-printing`: Predial screen with taxpayer code range input. Calls SP, renders 2 PDF templates per row, produces single merged PDF per range. Tracks history.
- `arbitrios-printing`: Arbitrios screen with taxpayer code range input. Calls SP, renders 1 PDF template per row, produces single merged PDF per range. Tracks history.
- `print-history`: Audit log of all print jobs — user, range, quantity, errors, type, timestamp.
- `concurrent-printing`: Multiple users print simultaneously without range blocking. No overlap restrictions.

### Modified Capabilities

None (greenfield project).

## Approach

Monorepo with npm workspaces (`packages/shared`, `packages/backend`, `packages/frontend`). Backend uses Clean Architecture folder boundaries (domain/application/infrastructure/presentation). PDF generation via `@react-pdf/renderer` server-side. SP integration via mssql repository pattern. Auth via next-auth proxy (CredentialsProvider + JWT). PDFs stored temporarily on disk, cleaned after download.

**Key deviation from exploration**: User explicitly rejected pessimistic range locking. Concurrency strategy is **no blocking** — each print job runs independently, tracking state via `PrintJob`/`PrintJobItem` tables with no exclusive locks.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| Monorepo root | New | `package.json` workspaces, `tsconfig.base.json`, `turbo.json` |
| `packages/shared/` | New | Domain entities, DTOs, enums |
| `packages/backend/` | New | Express app, SP repositories, PDF service, auth middleware |
| `packages/frontend/` | New | Next.js pages, shadcn components, next-auth config |
| `PrintJob` + `PrintJobItem` | New | DB tables for audit history |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| SP contract changes before SP finalized | High | Repository mapping isolated — only `toDomain()` affected |
| @react-pdf/renderer rendering quirks | Medium | Test output early, pin version, bundle app fonts |
| No testing config in project | High | Add Vitest + supertest before production code |

## Rollback Plan

Since no code exists yet, rollback would be deleting the generated files and reverting any DB changes (DROP `PrintJob`, `PrintJobItem` tables).

## Dependencies

- SQL Server with SPs for Predial and Arbitrios data retrieval
- `@react-pdf/renderer`, `next-auth`, `mssql`, `shadcn/ui`

## Success Criteria

- [ ] User can log in and see separate Predial and Arbitrios screens
- [ ] User enters a code range and receives a merged PDF with all templates
- [ ] Two users can print overlapping ranges simultaneously without errors
- [ ] Print history is recorded and viewable
- [ ] PDF renders correctly at A4 and A5 sizes
