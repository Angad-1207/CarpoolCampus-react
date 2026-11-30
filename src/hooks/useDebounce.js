/**
 * useDebounce – Custom hook that debounces a value.
 *
 * Usage:
 *   const debouncedSearch = useDebounce(searchTerm, 300);
 *   useEffect(() => { filterRides(debouncedSearch); }, [debouncedSearch]);
 *
 * Benefits:
 *   - Prevents expensive filtering on every keystroke
 *   - Reduces unnecessary re-renders
 *   - Performance optimization for search/filter inputs
 */
import { useEffect, useState } from 'react';

export function useDebounce(value, delayMs = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}

export default useDebounce;
