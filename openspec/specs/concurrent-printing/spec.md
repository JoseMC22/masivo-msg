# concurrent-printing Specification

## Purpose

Allow multiple users to print overlapping taxpayer code ranges simultaneously without blocking.

## Requirements

### REQ-CON-1: No Range Blocking

The system MUST NOT prevent two users from printing the same range concurrently.

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| 1 | Overlapping ranges | User A prints codes 1-100, User B simultaneously prints codes 50-150 | Both submit | Both jobs proceed without lock errors |
| 2 | Identical ranges | Two users request the exact same range at the same time | Both submit | Both complete independently |

### REQ-CON-2: Job Isolation

Each print job MUST be independent — one job's failure MUST NOT affect another.

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| 3 | Isolated failure | Job A has a failing code, Job B has clean data | Both run simultaneously | Job B completes fully, Job A records errors only in its own PrintJobItem |
