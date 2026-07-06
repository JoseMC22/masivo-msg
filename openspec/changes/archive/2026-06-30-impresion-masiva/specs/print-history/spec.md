# print-history Specification

## Purpose

Provide an audit trail of all print jobs with user, range, quantity, errors, type, and timestamp.

## Requirements

### REQ-HIST-1: History View

The system MUST display a table of all print jobs accessible from the main menu.

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| 1 | View history | User is authenticated | Navigate to History page | Table shows: usuario, tipo, desde, hasta, cantidad, errores, fecha, estado |
| 2 | Empty history | No print jobs exist | Open History page | Table shows "No hay registros" |

### REQ-HIST-2: Data Persistence

PrintJob and PrintJobItem records MUST persist in SQL Server.

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| 3 | App restart | Print data stored in SQL | Application restarts | History page still shows all records |
