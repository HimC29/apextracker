import { useState, useEffect } from "react";
import { getDriverStandings } from "../services/f1Api";

export function useDriverStandings() {
    const [standings, setStandings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        getDriverStandings()
            .then(setStandings)
            .catch(setError)
            .finally(() => setLoading(false));
    }, []);

    return { standings, loading, error };
}
