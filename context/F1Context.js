import { createContext, useContext } from "react";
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

    return (
        <F1Context.Provider
            value={{
                nextRace,
                lastRace,
                driverStandings,
                constructorStandings,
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
