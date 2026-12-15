// Convenience selector for the next race from the shared F1 data context.
import { useF1Data } from "../context/F1Context";

export function useNextRace() {
    const { data: nextRace, loading, error, refetch } = useF1Data().nextRace;
    return { nextRace, loading, error, refetch };
}
