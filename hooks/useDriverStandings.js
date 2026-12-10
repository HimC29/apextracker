import { useF1Data } from "../context/F1Context";

export function useDriverStandings() {
    const { data: standings, loading, error } = useF1Data().driverStandings;
    return { standings, loading, error };
}
