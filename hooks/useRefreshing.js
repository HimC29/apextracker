// Pull-to-refresh spinner state for the selector-driven tabs: runs the
// given refresh and clears the spinner afterwards. `refreshFn` must be
// stable (a useCallback, or a refetch from useCachedFetch), matching the
// identity the returned handler depends on.
import { useState, useCallback } from "react";

export function useRefreshing(refreshFn) {
    const [refreshing, setRefreshing] = useState(false);
    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        try {
            await refreshFn();
        } finally {
            setRefreshing(false);
        }
    }, [refreshFn]);

    return { refreshing, handleRefresh };
}
