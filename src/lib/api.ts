import { auth } from './firebase';

/**
 * Minimal fetch client for the Gym Buddy backend (Fastify on Render).
 * Every call attaches a fresh Firebase ID token; without a Firebase session
 * (demo mode) calls throw NoSessionError, which sync callers swallow — the
 * app keeps working fully offline.
 */
export const API_BASE = 'https://spotterug-backend.onrender.com';

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** No Firebase session — demo mode, nothing to sync. */
export class NoSessionError extends Error {
  constructor() {
    super('No Firebase session');
    this.name = 'NoSessionError';
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** Render free tier cold-starts can take ~30s — default generous. */
  timeoutMs?: number;
}

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const user = auth.currentUser;
  if (!user) throw new NoSessionError();
  const token = await user.getIdToken();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 30_000);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
    const data = (await res.json().catch(() => ({}))) as T & { message?: string };
    if (!res.ok) {
      throw new ApiError(res.status, data?.message ?? `Request failed (${res.status})`);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}
