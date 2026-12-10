import { useF1Data } from "../context/F1Context";

export function useNextRace() {
    const { data: nextRace, loading, error } = useF1Data().nextRace;
    return { nextRace, loading, error };
}
