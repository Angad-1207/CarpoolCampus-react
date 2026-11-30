/**
 * useAsync – Custom hook for managing async operation states.
 *
 * Returns { execute, data, error, loading, reset }
 *
 * Usage:
 *   const { execute, loading, error } = useAsync(api.rides.getAll);
 *   useEffect(() => { execute(); }, [execute]);
 *
 * This hook demonstrates:
 *   - Custom hooks (React Best Practice)
 *   - useCallback for stable references
 *   - Proper async/await with error handling
 *   - Loading, success, and error states
 */
import { useCallback, useRef, useState } from 'react';

export function useAsync(asyncFn, immediate = false) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const mountedRef = useRef(true);

  const execute = useCallback(
    async (...args) => {
      setLoading(true);
      setError(null);
      try {
        const result = await asyncFn(...args);
        if (mountedRef.current) {
          setData(result);
          setLoading(false);
        }
        return result;
      } catch (err) {
        if (mountedRef.current) {
          setError(err);
          setLoading(false);
        }
        throw err;
      }
    },
    [asyncFn]
  );

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { execute, data, error, loading, reset };
}

export default useAsync;
