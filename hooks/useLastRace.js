import { useF1Data } from "../context/F1Context";

export function useLastRace() {
    const { data: lastRace, loading, error } = useF1Data().lastRace;
    return { lastRace, loading, error };
}
