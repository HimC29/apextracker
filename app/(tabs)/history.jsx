// History tab: browse finished races by season and view race or qualifying results.
import { useCallback, useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { Spacing } from "../../constants/Theme";
import { SelectorLayout } from "../../constants/layout";
import { CURRENT_YEAR, YEAR_OPTIONS } from "../../constants/years";
import { useTheme } from "../../hooks/useTheme";
import { useCalendar } from "../../hooks/useCalendar";
import { useSessionResults } from "../../hooks/useSessionResults";
import { useSelectorDropdown } from "../../hooks/useSelectorDropdown";
import { useScrollToTop } from "../../hooks/useScrollToTop";
import { useRefreshing } from "../../hooks/useRefreshing";
import AppText from "../../components/AppText";
import Leaderboard from "../../components/Leaderboard";
import DropdownButton from "../../components/DropdownButton";
import RefreshScrollView from "../../components/RefreshScrollView";
import SegmentedToggle from "../../components/SegmentedToggle";
import SelectorDropdown from "../../components/SelectorDropdown";
import SprintBadge from "../../components/SprintBadge";
import RetryButton from "../../components/RetryButton";
import { formatLocalDay, localDateString } from "../../utils/time";

const SESSION_OPTIONS = [
    { label: "Race", value: "race" },
    { label: "Sprint", value: "sprint" },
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
    const {
        selector,
        toggleSelector,
        closeSelector,
        dropdownTop,
        onControlsLayout,
    } = useSelectorDropdown(96);
    const { scrollRef, scrollToTop } = useScrollToTop();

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

    const selectedRace = finishedRaces.find(
        (race) => race.round === effectiveRound,
    );
    const hasSprint = selectedRace?.sessions?.some(
        (session) => session.name === "Sprint",
    );
    // Sprint only exists for sprint weekends, so the Sprint segment comes
    // and goes with the selected race; if it was active for a non-sprint
    // race, fall back to Race (the Sprint preference resumes if the user
    // later picks a sprint weekend again).
    const effectiveSession =
        session === "sprint" && !hasSprint ? "race" : session;
    const sessionOptions = hasSprint
        ? SESSION_OPTIONS
        : SESSION_OPTIONS.filter((option) => option.value !== "sprint");

    const {
        data: sessionResults,
        loading: resultsLoading,
        error: resultsError,
        refetch,
    } = useSessionResults(year, effectiveRound, effectiveSession);

    const loading = calendarLoading || resultsLoading;
    const error = calendarError || resultsError;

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

    const refreshResults = useCallback(async () => {
        // Refresh the calendar too, so races finished since the season
        // was cached appear in the race picker.
        await Promise.all([refetchCalendar(), refetch()]);
    }, [refetch, refetchCalendar]);
    const { refreshing, handleRefresh } = useRefreshing(refreshResults);

    const raceOptions = useMemo(
        () =>
            finishedRaces.map((race) => {
                const isSprint = race.sessions?.some(
                    (session) => session.name === "Sprint",
                );
                return {
                    value: race.round,
                    label: race.raceName,
                    badge: isSprint ? <SprintBadge /> : undefined,
                    sublabel: `Round ${race.round} · ${formatLocalDay(new Date(`${race.date}T00:00:00`))}`,
                    // Extra haystack so selector search also matches circuit/location (and "sprint").
                    search: `${race.circuit} ${race.locality} ${race.country} ${isSprint ? "sprint" : ""}`,
                };
            }),
        [finishedRaces],
    );

    const items = useMemo(
        () =>
            sessionResults?.results?.map((result) =>
                effectiveSession !== "quali"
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
        [sessionResults, effectiveSession],
    );

    const noResults =
        !sessionResults ||
        !sessionResults.results ||
        sessionResults.results.length === 0;
    const hasFinishedRaces = finishedRaces.length > 0;
    const showNoFinishedRaces = !loading && !error && !hasFinishedRaces;
    const showNoSessionData =
        !loading && !error && hasFinishedRaces && noResults;
    const showResults = !loading && !error && !noResults;

    return (
        <View
            style={[
                SelectorLayout.screen,
                { backgroundColor: theme.background },
            ]}
        >
            <View style={SelectorLayout.controls} onLayout={onControlsLayout}>
                <View
                    style={[
                        SelectorLayout.bar,
                        { borderBottomColor: theme.border },
                    ]}
                >
                    <View style={SelectorLayout.toolbarRow}>
                        <DropdownButton
                            label={year}
                            accessibilityLabel={`Select year, currently ${year}`}
                            onPress={() => toggleSelector("year")}
                            isOpen={selector === "year"}
                        />
                        <DropdownButton
                            label={
                                calendarLoading
                                    ? "Loading..."
                                    : selectedRace
                                      ? selectedRace.raceName.replace(
                                            " Grand Prix",
                                            "",
                                        )
                                      : "No races"
                            }
                            accessibilityLabel={`Select race, currently ${selectedRace?.raceName ?? "none"}`}
                            onPress={() => toggleSelector("race")}
                            disabled={!finishedRaces.length}
                            wide
                            opacity={finishedRaces.length ? 1 : 0.5}
                            isOpen={selector === "race"}
                        />
                    </View>
                </View>

                <View
                    style={[
                        SelectorLayout.toggleBar,
                        { borderBottomColor: theme.border },
                    ]}
                >
                    <SegmentedToggle
                        value={effectiveSession}
                        onChange={handleSessionChange}
                        style={{ marginBottom: 0 }}
                        options={sessionOptions}
                        compact
                    />
                </View>
            </View>

            <RefreshScrollView
                scrollRef={scrollRef}
                refreshing={refreshing}
                onRefresh={handleRefresh}
            >
                {loading && <AppText>Loading...</AppText>}
                {error && (
                    <>
                        <AppText>Couldn’t load these results</AppText>
                        <RetryButton onPress={handleRefresh} />
                    </>
                )}

                {showNoFinishedRaces && (
                    <AppText>No finished races for {year}</AppText>
                )}

                {showNoSessionData && (
                    <AppText>
                        No{" "}
                        {SESSION_OPTIONS.find(
                            (option) => option.value === effectiveSession,
                        )?.label.toLowerCase()}{" "}
                        data for this race.
                    </AppText>
                )}

                {showResults && (
                    <>
                        <View style={styles.header}>
                            <AppText title style={styles.raceTitle}>
                                {sessionResults.raceName}
                            </AppText>
                            <AppText
                                style={[
                                    styles.subtitle,
                                    { color: theme.iconColor },
                                ]}
                            >
                                Round {sessionResults.round} ·{" "}
                                {sessionResults.circuit} · {sessionResults.date}
                            </AppText>
                        </View>
                        <Leaderboard
                            label="Classification"
                            items={items}
                            compact
                        />
                    </>
                )}
            </RefreshScrollView>

            {selector && (
                <Pressable
                    style={SelectorLayout.backdrop}
                    onPress={closeSelector}
                    accessibilityLabel="Dismiss"
                />
            )}
            {selector === "year" && (
                <SelectorDropdown
                    key="year"
                    top={dropdownTop}
                    onClose={closeSelector}
                    title="Select year"
                    options={YEAR_OPTIONS}
                    selectedValue={year}
                    onSelect={(newYear) => {
                        handleYearChange(newYear);
                        closeSelector();
                    }}
                    searchPlaceholder="Search years"
                />
            )}
            {selector === "race" && (
                <SelectorDropdown
                    key="race"
                    top={dropdownTop}
                    onClose={closeSelector}
                    title="Select race"
                    options={raceOptions}
                    selectedValue={effectiveRound}
                    onSelect={(newRound) => {
                        handleRaceChange(newRound);
                        closeSelector();
                    }}
                    searchPlaceholder="Search by GP, circuit, or round"
                />
            )}
        </View>
    );
};

export default History;

const styles = StyleSheet.create({
    header: {
        marginBottom: Spacing.md,
    },
    raceTitle: {
        fontSize: 22,
    },
    subtitle: {
        fontSize: 13,
        marginTop: 4,
    },
});
