import { normalizeBaseUrl } from './config';

/**
 * In-memory session token store.
 *
 * SECURITY:
 * Auth Bearer tokens are held strictly in JavaScript memory (never written to
 * localStorage or sessionStorage) to minimize XSS token exfiltration risk.
 * Backends that prefer HttpOnly cookies can set `credentials: 'include'`.
 */
let memoryAccessToken: string | null = null;

export function setInMemoryAuthToken(token: string | null): void {
  memoryAccessToken = token && token.trim() ? token.trim() : null;
}

export function getInMemoryAuthToken(): string | null {
  return memoryAccessToken;
}

export function clearInMemoryAuthToken(): void {
  memoryAccessToken = null;
}

export class IntegrationHttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: unknown;

  constructor(message: string, status: number, code = 'HTTP_ERROR', details?: unknown) {
    super(message);
    this.name = 'IntegrationHttpError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface HttpRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  query?: Record<string, string | number | boolean | null | undefined>;
  signal?: AbortSignal;
  timeoutMs?: number;
  /** Set true for public endpoints (e.g., Ryujin public recruitment apply) */
  skipAuth?: boolean;
  /** Optional Idempotency-Key header for non-idempotent mutations (claims, redemptions) */
  idempotencyKey?: string;
  /** Defaults to 'same-origin'; backends using cross-site HttpOnly cookies may opt into 'include' */
  credentials?: RequestCredentials;
}

export interface HttpClient {
  readonly baseUrl: string;
  request<T>(path: string, options?: HttpRequestOptions): Promise<T>;
}

export function createIdempotencyKey(scope: string, uniqueParts: Array<string | number>): string {
  const sanitizedScope = scope.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 32);
  const joined = uniqueParts
    .map((p) => String(p).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24))
    .filter(Boolean)
    .join(':');
  return `zyn-${sanitizedScope}-${joined || Date.now().toString(36)}`;
}

export function buildRequestUrl(
  baseUrl: string,
  path: string,
  query?: Record<string, string | number | boolean | null | undefined>
): string {
  const normalizedBase = normalizeBaseUrl(baseUrl);
  if (!normalizedBase) {
    throw new IntegrationHttpError('Invalid integration base URL', 0, 'INVALID_BASE_URL');
  }
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${normalizedBase}${cleanPath}`);
  if (query) {
    for (const [key, val] of Object.entries(query)) {
      if (val !== undefined && val !== null && val !== '') {
        url.searchParams.set(key, String(val));
      }
    }
  }
  return url.toString();
}

export function createHttpClient(
  baseUrl: string,
  defaults?: {
    getAuthToken?: () => string | null;
    defaultCredentials?: RequestCredentials;
    defaultTimeoutMs?: number;
    fetchImpl?: typeof fetch;
  }
): HttpClient {
  const normalizedBase = normalizeBaseUrl(baseUrl);
  if (!normalizedBase) {
    throw new IntegrationHttpError('Invalid integration base URL', 0, 'INVALID_BASE_URL');
  }

  const getToken = defaults?.getAuthToken ?? getInMemoryAuthToken;
  const defaultCredentials = defaults?.defaultCredentials ?? 'same-origin';
  const defaultTimeoutMs = defaults?.defaultTimeoutMs ?? 12_000;
  const fetchFn = defaults?.fetchImpl ?? globalThis.fetch.bind(globalThis);

  return {
    baseUrl: normalizedBase,
    async request<T>(path: string, options: HttpRequestOptions = {}): Promise<T> {
      const url = buildRequestUrl(normalizedBase, path, options.query);
      const headers: Record<string, string> = {
        Accept: 'application/json',
        ...(options.headers ?? {}),
      };

      if (options.body !== undefined) {
        headers['Content-Type'] = 'application/json';
      }

      if (!options.skipAuth) {
        const token = getToken();
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }
      }

      if (options.idempotencyKey) {
        headers['Idempotency-Key'] = options.idempotencyKey;
      }

      const controller = new AbortController();
      const timeoutMs = options.timeoutMs ?? defaultTimeoutMs;
      const timer =
        timeoutMs > 0
          ? globalThis.setTimeout(() => controller.abort(new Error('Request timeout')), timeoutMs)
          : null;

      const onExternalAbort = () => controller.abort(options.signal?.reason);
      if (options.signal) {
        if (options.signal.aborted) {
          controller.abort(options.signal.reason);
        } else {
          options.signal.addEventListener('abort', onExternalAbort, { once: true });
        }
      }

      try {
        const response = await fetchFn(url, {
          method: options.method ?? 'GET',
          headers,
          body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
          credentials: options.credentials ?? defaultCredentials,
          signal: controller.signal,
        });

        const contentType = response.headers.get('content-type') ?? '';
        const isJson = contentType.includes('application/json');
        const payload = isJson ? await response.json().catch(() => null) : await response.text().catch(() => null);

        if (!response.ok) {
          const detail =
            payload && typeof payload === 'object' && 'detail' in payload
              ? String((payload as { detail: unknown }).detail)
              : payload && typeof payload === 'object' && 'message' in payload
                ? String((payload as { message: unknown }).message)
                : `Request failed with status ${response.status}`;

          throw new IntegrationHttpError(detail, response.status, `HTTP_${response.status}`, payload);
        }

        return payload as T;
      } catch (err) {
        if (err instanceof IntegrationHttpError) throw err;
        const message = err instanceof Error ? err.message : 'Network error';
        throw new IntegrationHttpError(message, 0, 'NETWORK_ERROR', err);
      } finally {
        if (timer !== null) globalThis.clearTimeout(timer);
        if (options.signal) {
          options.signal.removeEventListener('abort', onExternalAbort);
        }
      }
    },
  };
}
