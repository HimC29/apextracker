// Fetches race, sprint, or qualifying results for a selected season and round.
// Results are cached per session so revisiting a race (or toggling
// sessions) is served instantly instead of refetching.
import { useCallback } from "react";
import {
    getQualifyingResults,
    getRaceResults,
    getSprintResults,
} from "../services/f1Api";
import { useCachedFetch } from "./useCachedFetch";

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
    const fetcher = useCallback(
        () => fetchSession(year, round, session),
        [year, round, session],
    );
    // Both the cache-hit and network paths deferred the prefetch by a tick;
    // that scheduling policy lives here, not in the shared engine.
    const warmOtherSessions = useCallback(
        () => schedulePrefetch(year, round, session),
        [year, round, session],
    );

    return useCachedFetch({
        cache: resultsCache,
        cacheKey: cacheKey(year, round, session),
        fetcher,
        enabled: round != null,
        onLoad: warmOtherSessions,
    });
}
