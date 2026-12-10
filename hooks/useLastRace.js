import { getLastRaceResults } from "../services/f1Api";
import { useFetch } from "./useFetch";

export function useLastRace() {
    const { data: lastRace, loading, error } = useFetch(getLastRaceResults);
    return { lastRace, loading, error };
}