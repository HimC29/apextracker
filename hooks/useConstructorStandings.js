// Convenience selector for constructor standings from the shared F1 data context.
import { useF1Data } from "../context/F1Context";

export function useConstructorStandings() {
    const {
        data: standings,
        loading,
        error,
        refetch,
    } = useF1Data().constructorStandings;
    return { standings, loading, error, refetch };
}
