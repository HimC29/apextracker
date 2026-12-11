// Generic async-data hook: runs a fetch function on mount and exposes data, loading, error, and refetch.
import { useState, useEffect, useCallback } from "react";

export function useFetch(fetchFn, initialData = null) {
    const [data, setData] = useState(initialData);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Memoized so the effect below only re-runs when the fetch function itself changes.
    const execute = useCallback(() => {
        setLoading(true);
        setError(null);
        return fetchFn()
            .then((result) => {
                setData(result);
            })
            .catch((err) => {
                setError(err);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [fetchFn]);

    useEffect(() => {
        execute();
    }, [execute]);

    return { data, loading, error, refetch: execute };
}
