// History tab: browse finished races by season and view race or qualifying results.
import { useCallback, useMemo, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";

import { Spacing } from "../../constants/Theme";
import { useTheme } from "../../hooks/useTheme";
import { useCalendar } from "../../hooks/useCalendar";
import { useSessionResults } from "../../hooks/useSessionResults";
import AppText from "../../components/AppText";
import Leaderboard from "../../components/Leaderboard";
import PillRow from "../../components/PillRow";
import RefreshScrollView from "../../components/RefreshScrollView";
import SegmentedToggle from "../../components/SegmentedToggle";
import { localDateString } from "../../utils/time";

const CURRENT_YEAR = new Date().getFullYear();
// The first world championship was 1950, so 1949 is the exclusive lower bound.
const YEARS = Array.from({ length: CURRENT_YEAR - 1949 }, (_, i) =>
    String(CURRENT_YEAR - i),
);
const YEAR_OPTIONS = YEARS.map((year) => ({ value: year, label: year }));

const SESSION_OPTIONS = [
    { label: "Race", value: "race" },
    { label: "Qualifying", value: "quali" },
];

const History = () => {
    const theme = useTheme();
    const [year, setYear] = useState(String(CURRENT_YEAR));
    // Set only when the user explicitly picks a year, so the automatic
    // early-season fallback below never fights their choice.
    const [yearManuallySelected, setYearManuallySelected] = useState(false);
    const [round, setRound] = useState(null);
    const [session, setSession] = useState("race");
    const [refreshing, setRefreshing] = useState(false);
    const scrollRef = useRef(null);

    const {
        races,
        loading: calendarLoading,
        error: calendarError,
        refetch: refetchCalendar,
    } = useCalendar(year);

    // Hide stale races from the previous year while a newly selected year loads.
    const finishedRaces = useMemo(
        () =>
            calendarLoading
                ? []
                : races.filter((race) => race.date < localDateString()),
        [calendarLoading, races],
    );
    // Before the first race of the season there is nothing to show for the
    // current year, so default to the previous (completed) season. Adjusting
    // state during render (rather than in an effect) lets React re-render
    // with the previous year before committing. Once the user picks a year
    // explicitly, respect that choice instead.
    if (
        !yearManuallySelected &&
        !calendarLoading &&
        !calendarError &&
        year === String(CURRENT_YEAR) &&
        finishedRaces.length === 0
    ) {
        setYear(String(CURRENT_YEAR - 1));
    }

    // Ignore a selected round from another year if it is not in this year's finished list.
    const roundInYear =
        round != null && finishedRaces.some((race) => race.round === round);
    const effectiveRound = roundInYear
        ? round
        : (finishedRaces[finishedRaces.length - 1]?.round ?? null);

    const {
        data,
        loading: resultsLoading,
        error: resultsError,
        refetch,
    } = useSessionResults(year, effectiveRound, session);

    const loading = calendarLoading || resultsLoading;
    const error = calendarError || resultsError;

    const scrollToTop = useCallback(() => {
        scrollRef.current?.scrollTo({ y: 0, animated: false });
    }, []);

    const handleYearChange = useCallback(
        (newYear) => {
            setYearManuallySelected(true);
            setYear(newYear);
            setRound(null);
            scrollToTop();
        },
        [scrollToTop],
    );

    const handleRaceChange = useCallback(
        (newRound) => {
            setRound(newRound);
            scrollToTop();
        },
        [scrollToTop],
    );

    const handleSessionChange = useCallback(
        (newSession) => {
            setSession(newSession);
            scrollToTop();
        },
        [scrollToTop],
    );

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        try {
            // Refresh the calendar too, so races finished since the season
            // was cached appear in the race picker.
            await Promise.all([refetchCalendar(), refetch()]);
        } finally {
            setRefreshing(false);
        }
    }, [refetch, refetchCalendar]);

    const raceOptions = useMemo(
        () =>
            finishedRaces.map((race) => ({
                value: race.round,
                label: race.raceName.replace(" Grand Prix", ""),
            })),
        [finishedRaces],
    );

    const items = useMemo(
        () =>
            data?.results?.map((result) =>
                session === "race"
                    ? {
                          pos: result.pos,
                          driver: result.driver,
                          subtext: result.constructor,
                          positionsGained: result.positionsGained,
                          hasFastestLap: result.hasFastestLap,
                          retired: result.retired,
                          rightText: `${result.points} pts`,
                          rightSubtext: result.time,
                      }
                    : {
                          pos: result.pos,
                          driver: result.driver,
                          subtext: result.constructor,
                          rightText: result.time,
                      },
            ) ?? [],
        [data, session],
    );

    const noResults = !data || !data.results || data.results.length === 0;

    return (
        <View style={[styles.screen, { backgroundColor: theme.background }]}>
            <View style={[styles.bar, { borderBottomColor: theme.border }]}>
                <PillRow
                    options={YEAR_OPTIONS}
                    value={year}
                    onChange={handleYearChange}
                    compact
                />
            </View>

            {finishedRaces.length > 0 && (
                <View style={[styles.bar, { borderBottomColor: theme.border }]}>
                    <PillRow
                        options={raceOptions}
                        value={effectiveRound}
                        onChange={handleRaceChange}
                        compact
                    />
                </View>
            )}

            <View
                style={[styles.toggleBar, { borderBottomColor: theme.border }]}
            >
                <SegmentedToggle
                    value={session}
                    onChange={handleSessionChange}
                    style={{ marginBottom: 0 }}
                    options={SESSION_OPTIONS}
                    compact
                />
            </View>

            <RefreshScrollView
                scrollRef={scrollRef}
                refreshing={refreshing}
                onRefresh={handleRefresh}
            >
                {loading && <AppText>Loading...</AppText>}
                {error && <AppText>Couldn’t load these results</AppText>}

                {!loading && !error && finishedRaces.length === 0 && (
                    <AppText>No finished races for {year}</AppText>
                )}

                {!loading &&
                    !error &&
                    finishedRaces.length > 0 &&
                    noResults && (
                        <AppText>
                            No {session === "race" ? "race" : "qualifying"} data
                            for this race.
                        </AppText>
                    )}

                {!loading && !error && !noResults && (
                    <Leaderboard
                        label={`${data.raceName} ${year}`}
                        items={items}
                        compact
                    />
                )}
            </RefreshScrollView>
        </View>
    );
};

export default History;

const styles = StyleSheet.create({
    screen: {
        flex: 1,
    },
    bar: {
        // Compact bars leave more room for the results list.
        paddingVertical: Spacing.xs,
        borderBottomWidth: 1,
    },
    toggleBar: {
        paddingHorizontal: Spacing.ml,
        paddingVertical: Spacing.xs,
        borderBottomWidth: 1,
    },
});
