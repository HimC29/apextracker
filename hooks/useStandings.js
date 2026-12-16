// Championship standings after a specific round, cached per year/round/kind
// so revisiting a selection is served instantly instead of refetching.
import { useCallback } from "react";
import { getConstructorStandings, getDriverStandings } from "../services/f1Api";
import { useCachedFetch } from "./useCachedFetch";

// The Constructors' Championship only began in 1958.
export const CONSTRUCTORS_FROM_YEAR = 1958;

async function fetchStandings(kind, year, round) {
    // No constructors' championship existed before 1958.
    if (kind === "constructors" && Number(year) < CONSTRUCTORS_FROM_YEAR)
        return [];
    return kind === "drivers"
        ? getDriverStandings(year, round)
        : getConstructorStandings(year, round);
}

// Module-level so the cache survives hook unmounts when navigating between screens.
const standingsCache = {};
const EMPTY_STANDINGS = [];

export function useStandingsFor(kind, year, round) {
    const fetcher = useCallback(
        () => fetchStandings(kind, year, round),
        [kind, year, round],
    );

    // Warm the cache for the other championship of the same round, since
    // switching Drivers/Constructors is the common next tap. The original
    // hook deferred this after a cache hit but ran it immediately after a
    // network fetch; that timing is preserved via `fromCache`.
    const warmOtherChampionship = useCallback(
        ({ fromCache }) => {
            const warmOtherCache = () => {
                const otherKind =
                    kind === "drivers" ? "constructors" : "drivers";
                const otherKey = `${year}/${round}/${otherKind}`;
                if (otherKey in standingsCache) return;
                fetchStandings(otherKind, year, round)
                    .then((otherResult) => {
                        standingsCache[otherKey] = otherResult;
                    })
                    .catch(() => {});
            };
            if (fromCache) setTimeout(warmOtherCache, 0);
            else warmOtherCache();
        },
        [kind, year, round],
    );

    const {
        data: standings,
        loading,
        error,
        refetch,
    } = useCachedFetch({
        cache: standingsCache,
        cacheKey: `${year}/${round}/${kind}`,
        fetcher,
        enabled: round != null,
        fallbackData: EMPTY_STANDINGS,
        onLoad: warmOtherChampionship,
    });

    return { standings, loading, error, refetch };
}
