# user-auth Specification

## Purpose

Authenticate users via username/password and protect all backend endpoints with JWT validation.

## Requirements

### REQ-AUTH-1: Login

The system MUST validate credentials against the user store and issue a JWT via next-auth CredentialsProvider.

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| 1 | Valid login | User exists with valid password | POST `/api/auth/login` with credentials | JWT returned, session created |
| 2 | Invalid credentials | Wrong username or password | POST `/api/auth/login` | HTTP 401, no session |
| 3 | Empty fields | Missing username or password | POST with partial body | HTTP 400, validation error |

### REQ-AUTH-2: Endpoint Protection

Every backend endpoint MUST reject requests without a valid JWT in the `Authorization` header.

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| 4 | Missing token | No Authorization header | Request to `/api/print/*` | HTTP 401 |
| 5 | Expired token | JWT past its expiry | Request with expired token | HTTP 401 |

### REQ-AUTH-3: Logout

The system MUST clear the session on logout.

| # | Scenario | Given | When | Then |
|---|----------|-------|------|------|
| 6 | Successful logout | Active session exists | POST `/api/auth/logout` | Session invalidated, further requests return 401 |
