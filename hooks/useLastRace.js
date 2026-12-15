// Convenience selector for the last race result from the shared F1 data context.
import { useF1Data } from "../context/F1Context";

export function useLastRace() {
    const { data: lastRace, loading, error, refetch } = useF1Data().lastRace;
    return { lastRace, loading, error, refetch };
}
