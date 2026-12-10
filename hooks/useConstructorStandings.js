import { useState, useEffect } from "react";
import { getConstructorStandings } from "../services/f1Api";

export function useConstructorStandings() {
    const [standings, setStandings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        getConstructorStandings()
            .then(setStandings)
            .catch(setError)
            .finally(() => setLoading(false));
    }, []);

    return { standings, loading, error };
}
