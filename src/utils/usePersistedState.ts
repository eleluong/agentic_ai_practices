import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

/**
 * React state backed by localStorage with safe JSON parsing and fallback.
 */
export function usePersistedState<T>(
  storageKey: string,
  defaultValue: T
): [T, Dispatch<SetStateAction<T>>, () => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw !== null) {
        return JSON.parse(raw) as T;
      }
    } catch {
      // Ignore storage read errors in restricted environments
    }
    return defaultValue;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // Ignore storage write errors
    }
  }, [storageKey, value]);

  const reset = () => {
    setValue(defaultValue);
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage remove errors
    }
  };

  return [value, setValue, reset];
}
