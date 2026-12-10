import { useState, useEffect } from "react";

export function useFetch(fetchFn, initialData = null) {
    const [data, setData] = useState(initialData);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let isMounted = true;
        setLoading(true);
        setError(null);

        fetchFn()
            .then((result) => {
                if (isMounted) setData(result);
            })
            .catch((err) => {
                if (isMounted) setError(err);
            })
            .finally(() => {
                if (isMounted) setLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, [fetchFn]);

    return { data, loading, error };
}
