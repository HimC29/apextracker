// Season race calendar hook that caches results per year so switching screens or years avoids refetching.
import { useState, useEffect, useCallback, useRef } from "react";
import { getSeasonCalendar } from "../services/f1Api";

// Module-level so the cache survives hook unmounts when navigating between screens.
const calendarCache = {};

export function useCalendar(year) {
    // Keep races and the year they belong to together so a stale list is never exposed.
    const [state, setState] = useState(() => ({
        year,
        races: calendarCache[year] || [],
        loading: !calendarCache[year],
        error: null,
    }));
    const requestIdRef = useRef(0);

    const fetchCalendar = useCallback(
        async (forceRefresh = false) => {
            // Invalidate any in-flight request so an older year cannot resolve over this one.
            const requestId = ++requestIdRef.current;

            // Serve from cache unless the caller explicitly asks for a refresh.
            if (!forceRefresh && calendarCache[year]) {
                setState({
                    year,
                    races: calendarCache[year],
                    loading: false,
                    error: null,
                });
                return;
            }

            // Clear the old list so another year's races are never shown while this one loads.
            setState({ year, races: [], loading: true, error: null });

            try {
                const result = await getSeasonCalendar(year);
                calendarCache[year] = result;
                if (requestId === requestIdRef.current) {
                    setState({
                        year,
                        races: result,
                        loading: false,
                        error: null,
                    });
                }
            } catch (error) {
                if (requestId === requestIdRef.current) {
                    setState({
                        year,
                        races: [],
                        loading: false,
                        error,
                    });
                }
            }
        },
        [year],
    );

    useEffect(() => {
        // Fetch-on-mount synchronizes with an external API; the synchronous setState in fetchCalendar() is intentional.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchCalendar(false);
    }, [fetchCalendar]);

    // Manual refresh path that bypasses the cache.
    const refetch = useCallback(() => fetchCalendar(true), [fetchCalendar]);

    // State may still describe the previous year for one render, so expose only the requested year.
    const isCurrentYear = state.year === year;
    return {
        races: isCurrentYear ? state.races : calendarCache[year] || [],
        loading: isCurrentYear ? state.loading : !calendarCache[year],
        error: isCurrentYear ? state.error : null,
        refetch,
    };
}
