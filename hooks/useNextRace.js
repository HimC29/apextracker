import { useState, useEffect } from "react";
import { getNextRace } from "../services/f1Api";

export function useNextRace() {
    const [nextRace, setNextRace] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        getNextRace()
            .then(setNextRace)
            .catch(setError)
            .finally(() => setLoading(false));
    }, []);

    return { nextRace, loading, error };
}
