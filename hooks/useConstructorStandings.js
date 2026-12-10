import { getConstructorStandings } from "../services/f1Api";
import { useFetch } from "./useFetch";

export function useConstructorStandings() {
    const { data: standings, loading, error } = useFetch(getConstructorStandings, []);
    return { standings, loading, error };
}
