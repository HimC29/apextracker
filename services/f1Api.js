// Thin client for the Jolpica (Ergast-compatible) F1 API that normalizes responses into app-friendly shapes.
const BASE_URL = "https://api.jolpi.ca/ergast/f1";

async function request(path) {
    const response = await fetch(`${BASE_URL}${path}`);
    if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
    }
    const json = await response.json();
    // Ergast wraps every payload in an MRData envelope.
    return json.MRData;
}

export async function getNextRace() {
    const data = await request(`/current/next.json`);
    const race = data.RaceTable.Races[0];

    if (!race) return null;

    return {
        raceName: race.raceName,
        round: race.round,
        date: race.date,
    };
}

export async function getDriverStandings() {
    const data = await request(`/current/driverStandings.json`);
    const lists = data?.StandingsTable?.StandingsLists ?? [];
    if (!lists.length) return [];
    const list = lists[0].DriverStandings;
    return list.map((d) => ({
        pos: d.position,
        driver: `${d.Driver.givenName} ${d.Driver.familyName}`,
        constructor: d.Constructors[0]?.name,
        wins: d.wins,
        pts: d.points,
    }));
}

export async function getConstructorStandings() {
    const data = await request(`/current/constructorStandings.json`);
    const lists = data?.StandingsTable?.StandingsLists ?? [];
    if (!lists.length) return [];
    const list = lists[0].ConstructorStandings;
    return list.map((c) => ({
        pos: c.position,
        team: c.Constructor.name,
        wins: c.wins,
        pts: c.points,
    }));
}

// Shared classification mapping used by the last-race, per-year/round
// race, and sprint endpoints, which return identical result shapes.
function mapRaceResults(race, results = race.Results) {
    return {
        raceName: race.raceName,
        round: race.round,
        date: race.date,
        circuit: race.Circuit.circuitName,
        results: results.map((r) => {
            const grid = Number(r.grid);
            const position = Number(r.position);
            // Show only the places gained/lost, not the grid slot itself.
            // A grid of 0 means a pit-lane start, and 0 gained/lost shows no arrow.
            const gained =
                Number.isFinite(grid) && grid > 0 && Number.isFinite(position)
                    ? grid - position
                    : null;
            // Lapped finishers completed fewer laps than the winner
            // (the first result), so show how many laps down they are.
            // Retirements also have fewer laps but must not show this.
            const winnerLaps = Number(results[0]?.laps);
            const lapsCompleted = Number(r.laps);
            const lapsDown =
                r.status === "Lapped" &&
                Number.isFinite(winnerLaps) &&
                Number.isFinite(lapsCompleted)
                    ? winnerLaps - lapsCompleted
                    : null;
            return {
                pos: r.position,
                driver: `${r.Driver.givenName} ${r.Driver.familyName}`,
                constructor: r.Constructor.name,
                // Lapped finishers show laps down; other non-finishers have
                // no lap time, so fall back to their status string.
                time:
                    lapsDown != null && lapsDown > 0
                        ? `+${lapsDown} LAP${lapsDown === 1 ? "" : "S"}`
                        : r.status === "Finished" && r.Time
                          ? r.Time.time
                          : r.status,
                points: r.points,
                positionsGained: gained !== 0 ? gained : null,
                hasFastestLap: r.FastestLap?.rank === "1",
                // Anything not a classified finisher (Finished/Lapped) counts as retired.
                retired: r.status !== "Finished" && r.status !== "Lapped",
            };
        }),
    };
}

export async function getLastRaceResults() {
    const data = await request("/current/last/results.json");
    const race = data.RaceTable.Races[0];

    if (!race) return null;

    return mapRaceResults(race);
}

export async function getRaceResults(year, round) {
    const data = await request(`/${year}/${round}/results.json`);
    const race = data.RaceTable.Races[0];

    if (!race) return null;

    return mapRaceResults(race);
}

export async function getSprintResults(year, round) {
    const data = await request(`/${year}/${round}/sprint.json`);
    const race = data.RaceTable.Races[0];

    // Non-sprint weekends return no race at all.
    if (!race?.SprintResults) return null;

    return mapRaceResults(race, race.SprintResults);
}

export async function getQualifyingResults(year, round) {
    const data = await request(`/${year}/${round}/qualifying.json`);
    const race = data.RaceTable.Races[0];

    if (!race || !race.QualifyingResults) return null;

    return {
        raceName: race.raceName,
        round: race.round,
        date: race.date,
        circuit: race.Circuit.circuitName,
        results: race.QualifyingResults.map((r) => ({
            pos: r.position,
            driver: `${r.Driver.givenName} ${r.Driver.familyName}`,
            constructor: r.Constructor.name,
            time: r.Q3 || r.Q2 || r.Q1 || "No time",
        })),
    };
}

const SESSIONS = [
    ["FirstPractice", "Practice 1"],
    ["SecondPractice", "Practice 2"],
    ["ThirdPractice", "Practice 3"],
    ["SprintQualifying", "Sprint Qualifying"],
    ["SprintShootout", "Sprint Shootout"],
    ["Sprint", "Sprint"],
    ["Qualifying", "Qualifying"],
];

// Older seasons don't have reliable session times, so only trust them from this year onward.
const MIN_TIME_YEAR = 2007;

function toUtcIso(date, time) {
    if (!date || !time) return null;
    // Ergast times are UTC but sometimes omit the Z suffix; normalize it for consistent parsing.
    return `${date}T${time.endsWith("Z") ? time : time + "Z"}`;
}

export async function getSeasonCalendar(year = "current") {
    const data = await request(`/${year}.json`);
    const races = data.RaceTable.Races;
    const trustTimes = year === "current" || Number(year) >= MIN_TIME_YEAR;

    return races.map((r) => ({
        round: r.round,
        raceName: r.raceName,
        circuit: r.Circuit.circuitName,
        locality: r.Circuit.Location.locality,
        country: r.Circuit.Location.country,
        date: r.date,
        startsAt: trustTimes ? toUtcIso(r.date, r.time) : null,
        sessions: trustTimes
            ? SESSIONS.filter(([key]) => r[key])
                  .map(([key, name]) => ({
                      name,
                      startsAt: toUtcIso(r[key].date, r[key].time),
                  }))
                  .filter((s) => s.startsAt)
                  .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
            : [],
    }));
}
