// Season race calendar hook that caches results per year so switching screens or years avoids refetching.
import { useCallback } from "react";
import { getSeasonCalendar } from "../services/f1Api";
import { useCachedFetch } from "./useCachedFetch";

// Module-level so the cache survives hook unmounts when navigating between screens.
const calendarCache = {};
const EMPTY_RACES = [];

export function useCalendar(year) {
    const fetcher = useCallback(() => getSeasonCalendar(year), [year]);

    const {
        data: races,
        loading,
        error,
        refetch,
    } = useCachedFetch({
        cache: calendarCache,
        cacheKey: year,
        fetcher,
        fallbackData: EMPTY_RACES,
    });

    return { races, loading, error, refetch };
}
