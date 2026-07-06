# arbitrios-printing Specification

## Purpose

Allow users to print Arbitrios tax templates for a range of taxpayer codes, producing a single merged PDF.

## Requirements

### REQ-ARB-1: Range Input

Same validation as REQ-PRD-1 — MUST accept integer DESDE and HASTA. Scenarios 1-3 from predial-printing apply identically.

### REQ-ARB-2: Data Retrieval

The system MUST call the Arbitrios SP with the range and map rows to ArbitriosRow entities. Scenarios 4-5 from predial-printing apply, substituting `ArbitriosRow`.

### REQ-ARB-3: PDF Generation

The system MUST render 1 template per row and merge into one PDF per range.

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| 4 | Multiple taxpayers | SP returns N rows | All templates rendered | Final PDF has N pages |
| 5 | Empty range | No taxpayers in range | Job starts | Empty PDF, zero count in history |

### REQ-ARB-4: Progress & History

SHOULD show progress via SSE, MUST record in PrintJob with TipoImpuesto='ARBITRIOS'. Scenarios 7-8 from predial-printing apply.
