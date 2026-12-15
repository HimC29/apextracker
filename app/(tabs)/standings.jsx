// Standings tab: Driver/Constructor championship standings after any
// selected round, switchable with one tap.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BackHandler, Pressable, StyleSheet, View } from "react-native";

import { Spacing } from "../../constants/Theme";
import { useTheme } from "../../hooks/useTheme";
import { useCalendar } from "../../hooks/useCalendar";
import {
    getConstructorStandings,
    getDriverStandings,
} from "../../services/f1Api";
import AppText from "../../components/AppText";
import Leaderboard from "../../components/Leaderboard";
import RetryButton from "../../components/RetryButton";
import RefreshScrollView from "../../components/RefreshScrollView";
import SegmentedToggle from "../../components/SegmentedToggle";
import SelectorDropdown from "../../components/SelectorDropdown";
import DropdownButton from "../../components/DropdownButton";
import SprintBadge from "../../components/SprintBadge";
import { formatLocalDay, localDateString } from "../../utils/time";

const CURRENT_YEAR = new Date().getFullYear();
// The first world championship was 1950, so 1949 is the exclusive lower bound.
const YEARS = Array.from({ length: CURRENT_YEAR - 1949 }, (_, i) =>
    String(CURRENT_YEAR - i),
);
const YEAR_OPTIONS = YEARS.map((year) => ({ value: year, label: year }));
const TAB_OPTIONS = [
    { label: "Drivers", value: "drivers" },
    { label: "Constructors", value: "constructors" },
];
// The Constructors' Championship only began in 1958.
const CONSTRUCTORS_FROM_YEAR = 1958;

// Points can be fractional in half-points eras, so round away
// floating-point noise when formatting the gap to the leader.
const formatGap = (gap) => String(Math.round(gap * 10) / 10);

const gapToLeader = (list, pts) => {
    const leaderPts = Number(list[0]?.pts);
    const ownPts = Number(pts);
    if (!Number.isFinite(leaderPts) || !Number.isFinite(ownPts))
        return undefined;
    const gap = leaderPts - ownPts;
    if (gap === 0) return "Leader";
    return gap > 0 ? `-${formatGap(gap)} pts` : undefined;
};

async function fetchStandings(kind, year, round) {
    // No constructors' championship existed before 1958.
    if (kind === "constructors" && Number(year) < CONSTRUCTORS_FROM_YEAR)
        return [];
    return kind === "drivers"
        ? getDriverStandings(year, round)
        : getConstructorStandings(year, round);
}

// Module-level so the cache survives hook unmounts when navigating between screens.
const standingsCache = {};

// Standings after a specific round, cached per year/round/kind so
// revisiting a selection is served instantly instead of refetching.
function useStandingsFor(kind, year, round) {
    const key = `${year}/${round}/${kind}`;
    const [state, setState] = useState(() => ({
        key,
        standings: standingsCache[key] ?? [],
        loading: round != null && !(key in standingsCache),
        error: null,
    }));
    const requestIdRef = useRef(0);

    const fetchForRound = useCallback(
        async (forceRefresh = false) => {
            // Invalidate any in-flight request so an older selection cannot resolve over this one.
            const requestId = ++requestIdRef.current;

            if (round == null) {
                setState({ key, standings: [], loading: false, error: null });
                return;
            }

            // Warm the cache for the other championship of the same round,
            // since switching Drivers/Constructors is the common next tap.
            const warmOtherCache = () => {
                const otherKind =
                    kind === "drivers" ? "constructors" : "drivers";
                const otherKey = `${year}/${round}/${otherKind}`;
                if (otherKey in standingsCache) return;
                fetchStandings(otherKind, year, round)
                    .then((otherResult) => {
                        standingsCache[otherKey] = otherResult;
                    })
                    .catch(() => {});
            };

            if (!forceRefresh && key in standingsCache) {
                setState({
                    key,
                    standings: standingsCache[key],
                    loading: false,
                    error: null,
                });
                setTimeout(warmOtherCache, 0);
                return;
            }

            setState({ key, standings: [], loading: true, error: null });

            try {
                const result = await fetchStandings(kind, year, round);
                standingsCache[key] = result;
                if (requestId === requestIdRef.current) {
                    setState({
                        key,
                        standings: result,
                        loading: false,
                        error: null,
                    });
                }
                warmOtherCache();
            } catch (error) {
                if (requestId === requestIdRef.current) {
                    setState({ key, standings: [], loading: false, error });
                }
            }
        },
        [key, kind, round, year],
    );

    useEffect(() => {
        // Fetch-on-mount synchronizes with an external API; the synchronous setState in fetchForRound is intentional.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchForRound(false);
    }, [fetchForRound]);

    const refetch = useCallback(() => fetchForRound(true), [fetchForRound]);

    // State may still describe the previous selection for one render, so expose only the requested standings.
    const isCurrent = state.key === key;
    return {
        standings: isCurrent ? state.standings : (standingsCache[key] ?? []),
        loading: isCurrent
            ? state.loading
            : round != null && !(key in standingsCache),
        error: isCurrent ? state.error : null,
        refetch,
    };
}

const Standings = () => {
    const theme = useTheme();
    const [tab, setTab] = useState("drivers");
    const [year, setYear] = useState(String(CURRENT_YEAR));
    const [round, setRound] = useState(null);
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

    // Ignore a selected round from another year if it is not in this year's finished list.
    const roundInYear =
        round != null && finishedRaces.some((race) => race.round === round);
    const effectiveRound = roundInYear
        ? round
        : (finishedRaces[finishedRaces.length - 1]?.round ?? null);

    const selectedRace = finishedRaces.find(
        (race) => race.round === effectiveRound,
    );
    const hasConstructors = Number(year) >= CONSTRUCTORS_FROM_YEAR;
    const isDriverStandings = tab === "drivers" || !hasConstructors;
    const tabOptions = hasConstructors
        ? TAB_OPTIONS
        : TAB_OPTIONS.filter((o) => o.value !== "constructors");

    const {
        standings: driverStandings,
        loading: driverLoading,
        error: driverError,
        refetch: driverRefetch,
    } = useStandingsFor("drivers", year, effectiveRound);
    const {
        standings: constructorStandings,
        loading: constructorLoading,
        error: constructorError,
        refetch: constructorRefetch,
    } = useStandingsFor("constructors", year, effectiveRound);

    const scrollToTop = useCallback(() => {
        scrollRef.current?.scrollTo({ y: 0, animated: false });
    }, []);

    const handleYearChange = useCallback(
        (newYear) => {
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

    const handleTabChange = useCallback(
        (newTab) => {
            setTab(newTab);
            scrollToTop();
        },
        [scrollToTop],
    );

    const loading =
        calendarLoading ||
        (isDriverStandings ? driverLoading : constructorLoading);
    const error =
        calendarError || (isDriverStandings ? driverError : constructorError);
    const activeLabel = isDriverStandings
        ? "Driver Standings"
        : "Constructor Standings";

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        try {
            // Refresh the calendar too, so a newly finished race can be picked.
            await Promise.all([
                refetchCalendar(),
                isDriverStandings ? driverRefetch() : constructorRefetch(),
            ]);
        } finally {
            setRefreshing(false);
        }
    }, [constructorRefetch, driverRefetch, isDriverStandings, refetchCalendar]);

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
                    search: `${race.circuit} ${race.locality} ${race.country} ${isSprint ? "sprint" : ""}`,
                };
            }),
        [finishedRaces],
    );

    const items = isDriverStandings
        ? driverStandings.map((driver) => ({
              pos: driver.pos,
              driver: driver.driver,
              subtext: [
                  driver.constructor,
                  driver.wins != null
                      ? `${driver.wins} win${driver.wins === "1" ? "" : "s"}`
                      : null,
              ]
                  .filter(Boolean)
                  .join(" · "),
              rightText: `${driver.pts} pts`,
              rightSubtext: gapToLeader(driverStandings, driver.pts),
          }))
        : constructorStandings.map((constructor) => ({
              pos: constructor.pos,
              driver: constructor.team,
              subtext: `${constructor.wins} wins`,
              rightText: `${constructor.pts} pts`,
              rightSubtext: gapToLeader(constructorStandings, constructor.pts),
          }));

    return (
        <View style={[styles.screen, { backgroundColor: theme.background }]}>
            <View
                style={styles.controls}
                onLayout={(e) => setControlsHeight(e.nativeEvent.layout.height)}
            >
                <View style={[styles.bar, { borderBottomColor: theme.border }]}>
                    <View style={styles.toolbarRow}>
                        <DropdownButton
                            label={year}
                            accessibilityLabel={`Select year, currently ${year}`}
                            onPress={() =>
                                setSelector(selector === "year" ? null : "year")
                            }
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
                            onPress={() =>
                                setSelector(selector === "race" ? null : "race")
                            }
                            disabled={!finishedRaces.length}
                            wide
                            opacity={finishedRaces.length ? 1 : 0.5}
                            isOpen={selector === "race"}
                        />
                    </View>
                </View>

                <View
                    style={[
                        styles.toggleBar,
                        { borderBottomColor: theme.border },
                    ]}
                >
                    <SegmentedToggle
                        value={isDriverStandings ? "drivers" : "constructors"}
                        onChange={handleTabChange}
                        style={{ marginBottom: 0 }}
                        options={tabOptions}
                        compact
                    />
                </View>
            </View>

            <RefreshScrollView
                scrollRef={scrollRef}
                refreshing={refreshing}
                onRefresh={handleRefresh}
            >
                {loading && <AppText>Loading standings...</AppText>}
                {error && (
                    <>
                        <AppText>Couldn’t load standings</AppText>
                        <RetryButton onPress={handleRefresh} />
                    </>
                )}

                {!loading && !error && finishedRaces.length === 0 && (
                    <AppText>No finished races for {year}</AppText>
                )}

                {!loading &&
                    !error &&
                    finishedRaces.length > 0 &&
                    items.length === 0 && (
                        <AppText>No standings available for this race.</AppText>
                    )}

                {!loading && !error && items.length > 0 && (
                    <Leaderboard label={activeLabel} items={items} />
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

export default Standings;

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
        // Compact bars leave more room for the standings list.
        paddingVertical: Spacing.xs,
        borderBottomWidth: 1,
    },
    toolbarRow: {
        flexDirection: "row",
        gap: Spacing.sm,
        paddingHorizontal: Spacing.ml,
    },
    toggleBar: {
        paddingHorizontal: Spacing.ml,
        paddingVertical: Spacing.xs,
        borderBottomWidth: 1,
    },
});
