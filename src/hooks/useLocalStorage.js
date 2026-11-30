/**
 * useLocalStorage – Custom hook for syncing state with localStorage.
 *
 * Usage:
 *   const [value, setValue] = useLocalStorage('my-key', defaultValue);
 *
 * Features:
 *   - Type-safe JSON serialization/deserialization
 *   - Error handling for storage quota or blocked storage
 *   - Lazy initialization for expensive default values
 */
import { useCallback, useState } from 'react';

export function useLocalStorage(key, defaultValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  const setValue = useCallback(
    (value) => {
      try {
        const valueToStore = typeof value === 'function' ? value(storedValue) : value;
        setStoredValue(valueToStore);
        localStorage.setItem(key, JSON.stringify(valueToStore));
      } catch {
        // Silently fail if localStorage is unavailable
      }
    },
    [key, storedValue]
  );

  const removeValue = useCallback(() => {
    try {
      localStorage.removeItem(key);
      setStoredValue(defaultValue);
    } catch {
      // Silently fail
    }
  }, [key, defaultValue]);

  return [storedValue, setValue, removeValue];
}

export default useLocalStorage;
