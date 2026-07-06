# predial-printing Specification

## Purpose

Allow users to print Predial tax templates for a range of taxpayer codes, producing a single merged PDF.

## Requirements

### REQ-PRD-1: Range Input

The system MUST accept integer DESDE and HASTA codes.

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| 1 | Valid range | DESDE < HASTA, both positive ints | User submits the form | Range accepted, print begins |
| 2 | Reversed range | DESDE > HASTA | User submits | Validation error shown |
| 3 | Non-numeric input | Letters or special chars | User submits | Validation error shown |

### REQ-PRD-2: Data Retrieval

The system MUST call the Predial SP with the range and map rows to domain entities.

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| 4 | SP returns rows | Taxpayers exist in range | Print job starts | Each row mapped to PredialRow entity |
| 5 | Empty range | No taxpayers in range | Print job starts | Job completes with empty PDF, zero count in history |

### REQ-PRD-3: PDF Generation

The system MUST render 2 templates (cara 1 and cara 2) per row and merge into one PDF per range.

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| 6 | Multiple taxpayers | SP returns N rows | All templates rendered | Final PDF has 2N pages, A4 or A5 per template |

### REQ-PRD-4: Progress & History

The system SHOULD show progress via SSE and MUST record the job in PrintJob.

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| 7 | Progress stream | Job is generating | Frontend listens to SSE | Events received per code processed |
| 8 | Job completion | All templates rendered | Job finishes | PrintJob row created with estado=COMPLETED, count=N |
