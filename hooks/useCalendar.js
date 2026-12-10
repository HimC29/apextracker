import { useState, useEffect, useCallback } from "react";
import { getSeasonCalendar } from "../services/f1Api";

const calendarCache = {};

export function useCalendar(year) {
    const [races, setRaces] = useState(calendarCache[year] || []);
    const [loading, setLoading] = useState(!calendarCache[year]);
    const [error, setError] = useState(null);

    const fetchCalendar = useCallback(
        async (forceRefresh = false) => {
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

    const refetch = useCallback(() => fetchCalendar(true), [fetchCalendar]);

    return { races, loading, error, refetch };
}
