// History tab: browse finished races by season and view race or qualifying results.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BackHandler, Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { Spacing } from "../../constants/Theme";
import { useTheme } from "../../hooks/useTheme";
import { useCalendar } from "../../hooks/useCalendar";
import { useSessionResults } from "../../hooks/useSessionResults";
import AppText from "../../components/AppText";
import Leaderboard from "../../components/Leaderboard";
import RefreshScrollView from "../../components/RefreshScrollView";
import SegmentedToggle from "../../components/SegmentedToggle";
import SelectorDropdown from "../../components/SelectorDropdown";
import SprintBadge from "../../components/SprintBadge";
import RetryButton from "../../components/RetryButton";
import { formatLocalDay, localDateString } from "../../utils/time";

const CURRENT_YEAR = new Date().getFullYear();
// The first world championship was 1950, so 1949 is the exclusive lower bound.
const YEARS = Array.from({ length: CURRENT_YEAR - 1949 }, (_, i) =>
    String(CURRENT_YEAR - i),
);
const YEAR_OPTIONS = YEARS.map((year) => ({ value: year, label: year }));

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
    const [selector, setSelector] = useState(null);
    const [controlsHeight, setControlsHeight] = useState(96);
    const [refreshing, setRefreshing] = useState(false);
    const scrollRef = useRef(null);

    // Android back button closes the open dropdown instead of leaving the tab.
    useEffect(() => {
        if (!selector) return;
        const subscription = BackHandler.addEventListener(
            "hardwareBackPress",
            () => {
                setSelector(null);
                return true;
            },
        );
        return () => subscription.remove();
    }, [selector]);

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
    const hasSprint = selectedRace?.sessions?.some((s) => s.name === "Sprint");
    // Sprint only exists for sprint weekends, so the Sprint segment comes
    // and goes with the selected race; if it was active for a non-sprint
    // race, fall back to Race (the Sprint preference resumes if the user
    // later picks a sprint weekend again).
    const effectiveSession =
        session === "sprint" && !hasSprint ? "race" : session;
    const sessionOptions = hasSprint
        ? SESSION_OPTIONS
        : SESSION_OPTIONS.filter((o) => o.value !== "sprint");

    const {
        data,
        loading: resultsLoading,
        error: resultsError,
        refetch,
    } = useSessionResults(year, effectiveRound, effectiveSession);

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
            finishedRaces.map((race) => {
                const isSprint = race.sessions?.some(
                    (s) => s.name === "Sprint",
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
            data?.results?.map((result) =>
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
        [data, effectiveSession],
    );

    const noResults = !data || !data.results || data.results.length === 0;

    return (
        <View style={[styles.screen, { backgroundColor: theme.background }]}>
            <View
                style={styles.controls}
                onLayout={(e) => setControlsHeight(e.nativeEvent.layout.height)}
            >
                <View style={[styles.bar, { borderBottomColor: theme.border }]}>
                    <View style={styles.toolbarRow}>
                        <Pressable
                            style={[
                                styles.dropdownButton,
                                styles.yearButton,
                                { backgroundColor: theme.uiBackground },
                            ]}
                            onPress={() =>
                                setSelector(selector === "year" ? null : "year")
                            }
                            accessibilityRole="button"
                            accessibilityLabel={`Select year, currently ${year}`}
                        >
                            <AppText style={styles.dropdownText}>
                                {year}
                            </AppText>
                            <Ionicons
                                name={
                                    selector === "year"
                                        ? "chevron-up"
                                        : "chevron-down"
                                }
                                size={16}
                                color={theme.iconColor}
                            />
                        </Pressable>
                        <Pressable
                            style={[
                                styles.dropdownButton,
                                styles.dropdownButtonWide,
                                {
                                    backgroundColor: theme.uiBackground,
                                    opacity: finishedRaces.length ? 1 : 0.5,
                                },
                            ]}
                            disabled={!finishedRaces.length}
                            onPress={() =>
                                setSelector(selector === "race" ? null : "race")
                            }
                            accessibilityRole="button"
                            accessibilityLabel={`Select race, currently ${selectedRace?.raceName ?? "none"}`}
                        >
                            <AppText
                                numberOfLines={1}
                                ellipsizeMode="tail"
                                style={[
                                    styles.dropdownText,
                                    styles.dropdownButtonWideText,
                                ]}
                            >
                                {calendarLoading
                                    ? "Loading..."
                                    : selectedRace
                                      ? selectedRace.raceName.replace(
                                            " Grand Prix",
                                            "",
                                        )
                                      : "No races"}
                            </AppText>
                            <Ionicons
                                name={
                                    selector === "race"
                                        ? "chevron-up"
                                        : "chevron-down"
                                }
                                size={16}
                                color={theme.iconColor}
                            />
                        </Pressable>
                    </View>
                </View>

                <View
                    style={[
                        styles.toggleBar,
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

                {!loading && !error && finishedRaces.length === 0 && (
                    <AppText>No finished races for {year}</AppText>
                )}

                {!loading &&
                    !error &&
                    finishedRaces.length > 0 &&
                    noResults && (
                        <AppText>
                            No{" "}
                            {SESSION_OPTIONS.find(
                                (o) => o.value === effectiveSession,
                            )?.label.toLowerCase()}{" "}
                            data for this race.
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

            {selector && (
                <Pressable
                    style={styles.backdrop}
                    onPress={() => setSelector(null)}
                    accessibilityLabel="Dismiss"
                />
            )}
            {selector === "year" && (
                <SelectorDropdown
                    key="year"
                    top={controlsHeight + Spacing.md}
                    onClose={() => setSelector(null)}
                    title="Select year"
                    options={YEAR_OPTIONS}
                    selectedValue={year}
                    onSelect={(newYear) => {
                        handleYearChange(newYear);
                        setSelector(null);
                    }}
                    searchPlaceholder="Search years"
                />
            )}
            {selector === "race" && (
                <SelectorDropdown
                    key="race"
                    top={controlsHeight + Spacing.md}
                    onClose={() => setSelector(null)}
                    title="Select race"
                    options={raceOptions}
                    selectedValue={effectiveRound}
                    onSelect={(newRound) => {
                        handleRaceChange(newRound);
                        setSelector(null);
                    }}
                    searchPlaceholder="Search by GP, circuit, or round"
                />
            )}
        </View>
    );
};

export default History;

const styles = StyleSheet.create({
    screen: {
        flex: 1,
    },
    // Above the dropdown backdrop so the toolbar buttons stay tappable
    // (pressing the same button toggles its dropdown closed).
    controls: {
        zIndex: 3,
        elevation: 3,
    },
    backdrop: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 2,
        elevation: 2,
        backgroundColor: "rgba(0, 0, 0, 0.35)",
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
    toolbarRow: {
        flexDirection: "row",
        gap: Spacing.sm,
        paddingHorizontal: Spacing.ml,
    },
    dropdownButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: 20,
    },
    yearButton: {
        width: 108,
    },
    dropdownButtonWide: {
        flex: 1,
    },
    dropdownText: {
        fontWeight: "700",
        fontSize: 13,
    },
    dropdownButtonWideText: {
        flex: 1,
        marginRight: Spacing.xs,
    },
});
