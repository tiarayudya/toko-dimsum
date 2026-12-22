import { useEffect, useRef } from 'react';

export function usePolling(callback, intervalMs = 10000) {
  const savedCb = useRef(callback);

  useEffect(() => {
    savedCb.current = callback;
  }, [callback]);

  useEffect(() => {
    const id = setInterval(() => savedCb.current?.(), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
}
