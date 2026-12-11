// Season race calendar hook that caches results per year so switching screens or years avoids refetching.
import { useState, useEffect, useCallback } from "react";
import { getSeasonCalendar } from "../services/f1Api";

// Module-level so the cache survives hook unmounts when navigating between screens.
const calendarCache = {};

export function useCalendar(year) {
    const [races, setRaces] = useState(calendarCache[year] || []);
    const [loading, setLoading] = useState(!calendarCache[year]);
    const [error, setError] = useState(null);

    const fetchCalendar = useCallback(
        async (forceRefresh = false) => {
            // Serve from cache unless the caller explicitly asks for a refresh.
            if (!forceRefresh && calendarCache[year]) {
                setRaces(calendarCache[year]);
                setLoading(false);
                setError(null);
                return;
            }

            setLoading(true);
            setError(null);

            try {
                const result = await getSeasonCalendar(year);
                calendarCache[year] = result;
                setRaces(result);
            } catch (err) {
                setError(err);
            } finally {
                setLoading(false);
            }
        },
        [year]
    );

    useEffect(() => {
        fetchCalendar(false);
    }, [fetchCalendar]);

    // Manual refresh path that bypasses the cache.
    const refetch = useCallback(() => fetchCalendar(true), [fetchCalendar]);

    return { races, loading, error, refetch };
}
