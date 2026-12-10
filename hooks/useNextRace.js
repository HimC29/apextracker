import { getNextRace } from "../services/f1Api";
import { useFetch } from "./useFetch";

export function useNextRace() {
    const { data: nextRace, loading, error } = useFetch(getNextRace);
    return { nextRace, loading, error };
}
