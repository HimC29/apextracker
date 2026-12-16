// Shared cached-fetch engine behind the calendar, session-results, and standings hooks.
// Each domain hook owns its module-level cache and passes it in, so caches survive
// unmounts and domains never share entries. A cacheKey must uniquely identify what
// its fetcher returns; the fetcher is only trusted to change together with the key.
// `onLoad({ fromCache })` fires after a cache hit or a successful fetch (even a
// superseded one) so callers can schedule their own prefetch policy.
import { useState, useEffect, useCallback, useRef } from "react";

export function useCachedFetch({
    cache,
    cacheKey,
    fetcher,
    enabled = true,
    fallbackData = null,
    onLoad = null,
}) {
    // Keep the requested key and its data together so a stale selection is
    // never exposed for one render; the return value below enforces that.
    // Presence is checked with `in`, not truthiness: null and [] are valid
    // cached values (e.g. a race with no sprint results caches null).
    const [state, setState] = useState(() => ({
        key: cacheKey,
        data: cacheKey in cache ? cache[cacheKey] : fallbackData,
        loading: enabled && !(cacheKey in cache),
        error: null,
    }));
    const requestIdRef = useRef(0);

    const fetchData = useCallback(
        async (forceRefresh = false) => {
            // Invalidate any in-flight request so an older selection cannot resolve over this one.
            const requestId = ++requestIdRef.current;

            if (!enabled) {
                setState({
                    key: cacheKey,
                    data: fallbackData,
                    loading: false,
                    error: null,
                });
                return;
            }

            // Serve from cache unless the caller explicitly asks for a refresh.
            if (!forceRefresh && cacheKey in cache) {
                setState({
                    key: cacheKey,
                    data: cache[cacheKey],
                    loading: false,
                    error: null,
                });
                onLoad?.({ fromCache: true });
                return;
            }

            // Clear the previous selection so its data is never shown while this one loads.
            setState({
                key: cacheKey,
                data: fallbackData,
                loading: true,
                error: null,
            });

            try {
                const result = await fetcher();
                // Cache even when superseded: the entry belongs to this key, and a
                // later visit to the same selection should still hit the cache.
                cache[cacheKey] = result;
                if (requestId === requestIdRef.current) {
                    setState({
                        key: cacheKey,
                        data: result,
                        loading: false,
                        error: null,
                    });
                }
                onLoad?.({ fromCache: false });
            } catch (error) {
                if (requestId === requestIdRef.current) {
                    setState({
                        key: cacheKey,
                        data: fallbackData,
                        loading: false,
                        error,
                    });
                }
            }
        },
        [cache, cacheKey, enabled, fallbackData, fetcher, onLoad],
    );

    useEffect(() => {
        // Fetch-on-mount synchronizes with an external API; the synchronous
        // setState calls in fetchData() are intentional (see the domain hooks
        // this replaces, which made the same trade-off).
        fetchData(false);
    }, [fetchData]);

    const refetch = useCallback(() => fetchData(true), [fetchData]);

    // State may still describe the previous selection for one render, so
    // expose only data belonging to the requested key.
    const isCurrent = state.key === cacheKey;
    return {
        data: isCurrent
            ? state.data
            : cacheKey in cache
              ? cache[cacheKey]
              : fallbackData,
        loading: isCurrent ? state.loading : enabled && !(cacheKey in cache),
        error: isCurrent ? state.error : null,
        refetch,
    };
}
