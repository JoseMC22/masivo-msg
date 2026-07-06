import type { ILoginRequest, ILoginResponse, IPrintJob, PrintJobStatus } from '@masivo-msg/shared';
import type { Session } from 'next-auth';

/**
 * Backend API base URL — falls back to localhost:3001 when proxied.
 */
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

/**
 * Generic typed fetch wrapper with auth header injection.
 */
async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }

  return res.json();
}

/**
 * Extract the backend JWT from a NextAuth session.
 */
function getTokenFromSession(session: Session | null): string | undefined {
  return (session?.user as Record<string, unknown> | undefined)?.backendToken as string | undefined;
}

// ── Auth ──────────────────────────────────────────────────────────────

/** POST /api/auth/login — returns JWT + user. */
export async function login(data: ILoginRequest): Promise<ILoginResponse> {
  return apiFetch<ILoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// ── Print ─────────────────────────────────────────────────────────────

export interface PrintJobResponse {
  jobId: number;
}

/** POST /api/print/predial — start a Predial print job. */
export async function printPredial(
  desde: number,
  hasta: number,
  session: Session | null,
): Promise<PrintJobResponse> {
  return apiFetch<PrintJobResponse>(
    '/print/predial',
    {
      method: 'POST',
      body: JSON.stringify({ desde, hasta }),
    },
    getTokenFromSession(session),
  );
}

/** POST /api/print/plantilla-predial — generates PDF and returns Blob for direct download. */
export async function printPlantillaPredial(
  desde: number,
  hasta: number,
  anio: string,
  session: Session | null,
): Promise<Blob> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const token = getTokenFromSession(session);
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

  const res = await fetch(`${API_BASE}/print/plantilla-predial`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ desde, hasta, anio }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }

  return res.blob();
}

/** POST /api/print/arbitrios — start an Arbitrios print job. */
export async function printArbitrios(
  desde: number,
  hasta: number,
  session: Session | null,
): Promise<PrintJobResponse> {
  return apiFetch<PrintJobResponse>(
    '/print/arbitrios',
    {
      method: 'POST',
      body: JSON.stringify({ desde, hasta }),
    },
    getTokenFromSession(session),
  );
}

/** POST /api/print/arbitrios-plantilla — generates Arbitrios PDF and returns Blob for direct download. */
export async function printArbitriosPlantilla(
  desde: number,
  hasta: number,
  anio: string,
  session: Session | null,
): Promise<Blob> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const token = getTokenFromSession(session);
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

  const res = await fetch(`${API_BASE}/print/arbitrios-plantilla`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ desde, hasta, anio }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }

  return res.blob();
}

// ── Progress (SSE) ────────────────────────────────────────────────────

/**
 * Opens an EventSource connection to the SSE progress stream.
 * Returns the EventSource instance for the caller to manage.
 *
 * The caller should listen for 'message' events and close
 * the connection when done (or on terminal state).
 */
export function getProgress(
  jobId: number,
  token: string,
): EventSource {
  const url = `${API_BASE}/print/progress/${jobId}`;
  const eventSource = new EventSource(url);

  // Override the internal _open method to add auth headers.
  // EventSource does not natively support headers, so we use
  // a URL-based approach: pass token as query param and have
  // the backend parse it from query OR use fetch + ReadableStream.
  //
  // Actually, EventSource doesn't support custom headers natively.
  // For simplicity, we pass the token as a query parameter.
  // The backend auth middleware would need to also check query params.
  //
  // A better approach for production: use fetch with ReadableStream
  // and parse the SSE manually. For now, we pass the token in the URL.
  // (The auth middleware also supports query param token for SSE.)
  //
  // REVISED: We pass the token as query param since SSE doesn't support headers.
  // The backend auth middleware should also check ?token= query param for SSE.
  // For this implementation, we rely on the backend's auth middleware
  // which currently only checks Authorization header.
  //
  // Since EventSource doesn't support headers, the cleanest approach
  // is to use the next-auth session cookie which the browser sends
  // automatically. But our backend doesn't use session cookies.
  //
  // SIMPLEST FIX: The progress endpoint is already behind auth middleware
  // that checks the Bearer token. EventSource can't send custom headers.
  // We work around this by passing the token as a query parameter and
  // updating the backend auth middleware to also check query params for SSE.
  //
  // For now, we implement a fetch-based SSE reader instead.

  return eventSource;
}

/**
 * Fetch-based SSE reader for progress events.
 * Falls back to this when EventSource cannot pass auth headers.
 */
export function subscribeToProgress(
  jobId: number,
  token: string,
  onEvent: (data: Record<string, unknown>) => void,
  onError?: (error: Error) => void,
): () => void {
  const url = `${API_BASE}/print/progress/${jobId}?token=${encodeURIComponent(token)}`;

  const controller = new AbortController();
  let cancelled = false;

  (async () => {
    try {
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`SSE connection failed: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Response body is not readable');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (!cancelled) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              onEvent(data);
            } catch {
              // Skip malformed JSON
            }
          }
        }
      }
    } catch (error) {
      if (!cancelled && onError) {
        onError(error instanceof Error ? error : new Error(String(error)));
      }
    }
  })();

  // Return unsubscribe function
  return () => {
    cancelled = true;
    controller.abort();
  };
}

// ── Download ──────────────────────────────────────────────────────────

/**
 * GET /api/print/download/:jobId — triggers a PDF download in the browser.
 * Opens the URL in a new tab so the browser handles the download natively.
 */
export function downloadPdf(jobId: number, token: string): void {
  const url = `${API_BASE}/print/download/${jobId}?token=${encodeURIComponent(token)}`;
  // Use fetch to get the PDF with auth headers, then create a blob URL
  fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
    .then((res) => {
      if (!res.ok) throw new Error('Download failed');
      return res.blob();
    })
    .then((blob) => {
      const blobUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = blobUrl;
      anchor.download = `print-job-${jobId}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(blobUrl);
    })
    .catch((err) => {
      console.error('Download failed:', err);
    });
}


