// Convenience selector for driver standings from the shared F1 data context.
import { useF1Data } from "../context/F1Context";

export function useDriverStandings() {
    const {
        data: standings,
        loading,
        error,
        refetch,
    } = useF1Data().driverStandings;
    return { standings, loading, error, refetch };
}
