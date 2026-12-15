// Fetches race, sprint, or qualifying results for a selected season and round.
// Results are cached per session so revisiting a race (or toggling
// sessions) is served instantly instead of refetching.
import { useCallback, useEffect, useRef, useState } from "react";
import {
    getQualifyingResults,
    getRaceResults,
    getSprintResults,
} from "../services/f1Api";

const SESSIONS = ["race", "sprint", "quali"];

// Module-level so the cache survives hook unmounts when navigating between screens.
const resultsCache = {};

function fetchSession(year, round, session) {
    if (session === "quali") return getQualifyingResults(year, round);
    if (session === "sprint") return getSprintResults(year, round);
    return getRaceResults(year, round);
}

function cacheKey(year, round, session) {
    return `${year}/${round}/${session}`;
}

// Warm the cache for the other sessions of the same race, since toggling
// between them is the common next tap. Failures are ignored: the results
// will simply be fetched on demand when actually selected.
function prefetchOtherSessions(year, round, session) {
    if (round == null) return;
    for (const otherSession of SESSIONS) {
        if (otherSession === session) continue;
        const key = cacheKey(year, round, otherSession);
        if (key in resultsCache) continue;
        fetchSession(year, round, otherSession)
            .then((result) => {
                resultsCache[key] = result;
            })
            .catch(() => {});
    }
}

function schedulePrefetch(year, round, session) {
    setTimeout(() => prefetchOtherSessions(year, round, session), 0);
}

export function useSessionResults(year, round, session) {
    const key = cacheKey(year, round, session);
    const [state, setState] = useState(() => ({
        key,
        data: resultsCache[key] ?? null,
        loading: round != null && !(key in resultsCache),
        error: null,
    }));
    const requestIdRef = useRef(0);

    const fetchResults = useCallback(
        async (forceRefresh = false) => {
            // Invalidate any in-flight request so an older selection cannot resolve over this one.
            const requestId = ++requestIdRef.current;

            if (round == null) {
                setState({ key, data: null, loading: false, error: null });
                return;
            }

            // Serve from cache unless the caller explicitly asks for a refresh.
            if (!forceRefresh && key in resultsCache) {
                setState({
                    key,
                    data: resultsCache[key],
                    loading: false,
                    error: null,
                });
                schedulePrefetch(year, round, session);
                return;
            }

            setState({ key, data: null, loading: true, error: null });

            try {
                const result = await fetchSession(year, round, session);
                resultsCache[key] = result;
                if (requestId === requestIdRef.current) {
                    setState({
                        key,
                        data: result,
                        loading: false,
                        error: null,
                    });
                }
                schedulePrefetch(year, round, session);
            } catch (error) {
                if (requestId === requestIdRef.current) {
                    setState({
                        key,
                        data: null,
                        loading: false,
                        error,
                    });
                }
            }
        },
        [key, round, session, year],
    );

    useEffect(() => {
        fetchResults(false);
    }, [fetchResults]);

    const refetch = useCallback(() => fetchResults(true), [fetchResults]);

    // State may still describe the previous selection for one render, so expose only the requested session.
    const isCurrent = state.key === key;
    return {
        data: isCurrent ? state.data : (resultsCache[key] ?? null),
        loading: isCurrent
            ? state.loading
            : round != null && !(key in resultsCache),
        error: isCurrent ? state.error : null,
        refetch,
    };
}
