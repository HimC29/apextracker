import { createContext, useContext, useState, useCallback } from "react";
import { useFetch } from "../hooks/useFetch";
import {
    getNextRace,
    getLastRaceResults,
    getDriverStandings,
    getConstructorStandings,
} from "../services/f1Api";

const F1Context = createContext(null);

export function F1Provider({ children }) {
    const nextRace = useFetch(getNextRace);
    const lastRace = useFetch(getLastRaceResults);
    const driverStandings = useFetch(getDriverStandings, []);
    const constructorStandings = useFetch(getConstructorStandings, []);
    const [refreshing, setRefreshing] = useState(false);

    const refreshAll = useCallback(async () => {
        setRefreshing(true);
        await Promise.all([
            nextRace.refetch(),
            lastRace.refetch(),
            driverStandings.refetch(),
            constructorStandings.refetch(),
        ]);
        setRefreshing(false);
    }, [
        nextRace.refetch,
        lastRace.refetch,
        driverStandings.refetch,
        constructorStandings.refetch,
    ]); // eslint-disable-line react-hooks/exhaustive-deps -- refetch callbacks are stable; depending on the whole objects would recreate refreshAll on every render

    return (
        <F1Context.Provider
            value={{
                nextRace,
                lastRace,
                driverStandings,
                constructorStandings,
                refreshing,
                refreshAll,
            }}
        >
            {children}
        </F1Context.Provider>
    );
}

export function useF1Data() {
    const context = useContext(F1Context);
    if (!context) {
        throw new Error("useF1Data must be used inside an F1Provider");
    }
    return context;
}
