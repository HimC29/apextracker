import { useState, useEffect } from "react";
import { getLastRaceResults } from "../services/f1Api";

export function useLastRace() {
    const [lastRace, setLastRace] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        getLastRaceResults()
            .then(setLastRace)
            .catch(setError)
            .finally(() => setLoading(false));
    }, []);

    return { lastRace, loading, error };
}