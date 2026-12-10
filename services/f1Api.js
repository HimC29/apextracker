const BASE_URL = "https://api.jolpi.ca/ergast/f1";

async function request(path) {
    const response = await fetch(`${BASE_URL}${path}`);
    if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
    }
    const json = await response.json();
    return json.MRData;
}

export async function getNextRace() {
    const data = await request(`/current/next.json`);
    const race = data.RaceTable.Races[0];

    if (!race) return null;

    return {
        raceName: race.raceName,
        round: race.round,
        date: race.date
    };
}

export async function getDriverStandings() {
    const data = await request(`/current/driverStandings.json`);
    const list = data.StandingsTable.StandingsLists[0].DriverStandings;
    return list.map((d) => ({
        pos: d.position,
        driver: `${d.Driver.givenName} ${d.Driver.familyName}`,
        constructor: d.Constructors[0]?.name,
        pts: d.points,
    }));
}

export async function getConstructorStandings() {
    const data = await request(`/current/constructorStandings.json`);
    const list = data.StandingsTable.StandingsLists[0].ConstructorStandings;
    return list.map((c) => ({
        pos: c.position,
        team: c.Constructor.name,
        wins: c.wins,
        pts: c.points,
    }));
}

export async function getLastRaceResults() {
    const data = await request("/current/last/results.json");
    const race = data.RaceTable.Races[0];

    if (!race) return null;

    return {
        raceName: race.raceName,
        round: race.round,
        date: race.date,
        circuit: race.Circuit.circuitName,
        results: race.Results.map((r) => ({
            pos: r.position,
            driver: `${r.Driver.givenName} ${r.Driver.familyName}`,
            constructor: r.Constructor.name,
            time: r.status === "Finished" && r.Time ? r.Time.time : r.status,
            points: r.points,
        })),
    };
}

export async function getSeasonCalendar(year = "current") {
    const data = await request(`/${year}.json`);
    const races = data.RaceTable.Races;
    return races.map((r) => ({
        round: r.round,
        raceName: r.raceName,
        circuit: r.Circuit.circuitName,
        locality: r.Circuit.Location.locality,
        country: r.Circuit.Location.country,
        date: r.date,
        time: r.time || null,
    }));
}
