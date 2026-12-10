import { getDriverStandings } from "../services/f1Api";
import { useFetch } from "./useFetch";

export function useDriverStandings() {
    const { data: standings, loading, error } = useFetch(getDriverStandings, []);
    return { standings, loading, error };
}
