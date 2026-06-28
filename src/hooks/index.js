import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Generic data-fetching hook.
 * fetchFn: () => Promise<{ data: { data: T } }>
 * deps: dependency array that re-triggers the fetch
 */
export function useFetch(fetchFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const execute = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchFn();
      if (mountedRef.current) setData(res.data.data);
    } catch (err) {
      if (mountedRef.current) setError(err?.response?.data?.message || 'Something went wrong');
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { execute(); }, [execute]);

  return { data, loading, error, refetch: execute };
}

/**
 * Debounce a value by `delay` ms.
 */
export function useDebounce(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

/**
 * Polling hook — calls `fn` every `interval` ms while `active` is true.
 */
export function usePolling(fn, interval = 5000, active = true) {
  useEffect(() => {
    if (!active) return;
    const id = setInterval(fn, interval);
    return () => clearInterval(id);
  }, [fn, interval, active]);
}

/**
 * Local-storage backed state.
 */
export function useLocalStorage(key, initialValue) {
  const [state, setState] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback((value) => {
    setState(value);
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }, [key]);

  return [state, setValue];
}

/**
 * Pagination state helper.
 */
export function usePagination(initial = 1) {
  const [page, setPage] = useState(initial);
  const goNext = () => setPage((p) => p + 1);
  const goPrev = () => setPage((p) => Math.max(1, p - 1));
  const reset = () => setPage(1);
  return { page, setPage, goNext, goPrev, reset };
}
