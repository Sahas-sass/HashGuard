// Calls to the HashGuard API (../backend). The session lives in an httpOnly
// cookie, so no token is ever stored or readable here.

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly data: Record<string, unknown>;

  constructor(status: number, data: Record<string, unknown>) {
    super(typeof data.error === 'string' ? data.error : `HTTP ${status}`);
    this.status = status;
    this.code = typeof data.error === 'string' ? data.error : 'unknown';
    this.data = data;
  }
}

/** Called when any request finds the session gone, so the app can go to sign-in. */
let onSignedOut: () => void = () => {};
export function setSignedOutHandler(handler: () => void) {
  onSignedOut = handler;
}

export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method: init.method ?? 'GET',
      credentials: 'same-origin',
      headers: init.body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    throw new ApiError(0, { error: 'offline' });
  }

  if (res.status === 204) return undefined as T;
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    // A 502/504 from the dev proxy means the API is not running.
    if (res.status === 502 || res.status === 504) throw new ApiError(0, { error: 'offline' });
    if (res.status === 401 && !path.startsWith('/auth/login')) onSignedOut();
    throw new ApiError(res.status, data);
  }
  return data as T;
}
