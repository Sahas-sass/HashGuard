// Loads JSON from the API for a page, with loading and error states.
import { useCallback, useEffect, useState } from 'react';

import { api, ApiError } from './api';

type State<T> = { data?: T; error?: ApiError; loading: boolean };

export function useApi<T>(path: string) {
  const [state, setState] = useState<State<T>>({ loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setState((s) => ({ data: s.data, loading: true }));
    api<T>(path)
      .then((data) => live && setState({ data, loading: false }))
      .catch((err: unknown) => {
        if (live) setState({ error: err instanceof ApiError ? err : new ApiError(0, {}), loading: false });
      });
    return () => {
      live = false;
    };
  }, [path, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  const setData = useCallback((data: T) => setState({ data, loading: false }), []);
  return { ...state, reload, setData };
}

/** A plain sentence for an API error. */
export function errorMessage(err: unknown): string {
  if (!(err instanceof ApiError)) return 'Something went wrong. Please try again.';
  if (err.code === 'offline') return 'The HashGuard API is not reachable. Is the backend running?';
  if (err.status === 403) return 'Your role does not allow this. Ask your Organization Admin if you need access.';
  if (err.status === 404) return 'This item no longer exists.';
  if (typeof err.data.message === 'string') return err.data.message;
  return 'Something went wrong. Please try again.';
}

/** Field errors from a 400/409 answer, keyed by field name. */
export function fieldErrors(err: unknown): Record<string, string> {
  if (err instanceof ApiError && err.data.fields && typeof err.data.fields === 'object') {
    return err.data.fields as Record<string, string>;
  }
  return {};
}
