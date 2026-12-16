// Standings tab: Driver/Constructor championship standings after any
// selected round, switchable with one tap.
import { useCallback, useMemo, useState } from "react";
import { Pressable, View } from "react-native";

import { SelectorLayout } from "../../constants/layout";
import { CURRENT_YEAR, YEAR_OPTIONS } from "../../constants/years";
import { useTheme } from "../../hooks/useTheme";
import { useCalendar } from "../../hooks/useCalendar";
import {
    CONSTRUCTORS_FROM_YEAR,
    useStandingsFor,
} from "../../hooks/useStandings";
import { useSelectorDropdown } from "../../hooks/useSelectorDropdown";
import { useScrollToTop } from "../../hooks/useScrollToTop";
import { useRefreshing } from "../../hooks/useRefreshing";
import AppText from "../../components/AppText";
import Leaderboard from "../../components/Leaderboard";
import RetryButton from "../../components/RetryButton";
import RefreshScrollView from "../../components/RefreshScrollView";
import SegmentedToggle from "../../components/SegmentedToggle";
import SelectorDropdown from "../../components/SelectorDropdown";
import DropdownButton from "../../components/DropdownButton";
import SprintBadge from "../../components/SprintBadge";
import { formatLocalDay, localDateString } from "../../utils/time";

const TAB_OPTIONS = [
    { label: "Drivers", value: "drivers" },
    { label: "Constructors", value: "constructors" },
];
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

const Standings = () => {
    const theme = useTheme();
    const [tab, setTab] = useState("drivers");
    const [year, setYear] = useState(String(CURRENT_YEAR));
    const [round, setRound] = useState(null);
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

    const refreshStandings = useCallback(async () => {
        // Refresh the calendar too, so a newly finished race can be picked.
        await Promise.all([
            refetchCalendar(),
            isDriverStandings ? driverRefetch() : constructorRefetch(),
        ]);
    }, [constructorRefetch, driverRefetch, isDriverStandings, refetchCalendar]);
    const { refreshing, handleRefresh } = useRefreshing(refreshStandings);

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

export default Standings;
