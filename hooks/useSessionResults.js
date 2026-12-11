// Fetches race or qualifying results for a selected season and round.
import { useCallback } from "react";
import { useFetch } from "./useFetch";
import { getQualifyingResults, getRaceResults } from "../services/f1Api";

export function useSessionResults(year, round, session) {
    const fetchResults = useCallback(() => {
        if (round == null) return Promise.resolve(null);
        return session === "quali"
            ? getQualifyingResults(year, round)
            : getRaceResults(year, round);
    }, [year, round, session]);

    return useFetch(fetchResults);
}
