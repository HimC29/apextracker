// Generic async-data hook: runs a fetch function on mount and exposes data, loading, error, and refetch.
import { useState, useEffect, useCallback, useRef } from "react";

export function useFetch(fetchFn, initialData = null) {
    const [data, setData] = useState(initialData);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const requestId = useRef(0);

    // Memoized so the effect below only re-runs when the fetch function itself changes.
    const execute = useCallback(() => {
        const id = ++requestId.current;
        setLoading(true);
        setError(null);
        return fetchFn()
            .then((result) => {
                // Ignore slow responses from requests that have since been superseded.
                if (id === requestId.current) setData(result);
            })
            .catch((err) => {
                if (id === requestId.current) setError(err);
            })
            .finally(() => {
                if (id === requestId.current) setLoading(false);
            });
    }, [fetchFn]);

    useEffect(() => {
        // Fetch-on-mount synchronizes with an external API; the synchronous setLoading in execute() is intentional.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        execute();
    }, [execute]);

    return { data, loading, error, refetch: execute };
}
