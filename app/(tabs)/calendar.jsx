// Calendar tab: lets the user pick a season and highlights/auto-scrolls to the next race.
import { useState, useCallback, useRef, useEffect } from "react";
import { StyleSheet, View, Pressable } from "react-native";

import { Spacing, Colors } from "../../constants/Theme";
import { SelectorLayout } from "../../constants/layout";
import { CURRENT_YEAR, YEAR_OPTIONS } from "../../constants/years";
import { useTheme } from "../../hooks/useTheme";
import { useCalendar } from "../../hooks/useCalendar";
import { useSelectorDropdown } from "../../hooks/useSelectorDropdown";
import { useScrollToTop } from "../../hooks/useScrollToTop";
import { useRefreshing } from "../../hooks/useRefreshing";
import AppText from "../../components/AppText";
import Card from "../../components/Card";
import DropdownButton from "../../components/DropdownButton";
import SessionTimes from "../../components/SessionTimes";
import SprintBadge from "../../components/SprintBadge";
import RetryButton from "../../components/RetryButton";
import SelectorDropdown from "../../components/SelectorDropdown";
import RefreshScrollView from "../../components/RefreshScrollView";
import {
    formatLocalDate,
    formatLocalTime,
    localDateString,
} from "../../utils/time";

function RaceCard({
    race,
    theme,
    isNextRace,
    shouldDim,
    onLayout,
    onSessionToggle,
}) {
    const hasSprint = race.sessions?.some(
        (session) => session.name === "Sprint",
    );
    const start = race.startsAt ? new Date(race.startsAt) : null;
    // Append midnight so the date is parsed in local time instead of UTC.
    const dateLabel = start
        ? null
        : formatLocalDate(new Date(`${race.date}T00:00:00`));

    return (
        <View onLayout={onLayout}>
            <Card
                style={[
                    styles.card,
                    isNextRace && {
                        borderColor: Colors.primary,
                        borderWidth: 2,
                    },
                    shouldDim && { opacity: 0.6 },
                ]}
            >
                <View style={styles.cardHeader}>
                    <AppText style={styles.roundLabel}>
                        ROUND {race.round}
                    </AppText>
                    <View style={styles.badges}>
                        {hasSprint && <SprintBadge />}
                        {isNextRace && (
                            <View
                                style={[
                                    styles.badge,
                                    {
                                        backgroundColor: Colors.primary,
                                    },
                                ]}
                            >
                                <AppText
                                    style={[
                                        styles.badgeText,
                                        {
                                            color: "#FFFFFF",
                                        },
                                    ]}
                                >
                                    Up Next
                                </AppText>
                            </View>
                        )}
                    </View>
                </View>
                <AppText title style={styles.raceName}>
                    {race.raceName}
                </AppText>
                <AppText
                    style={[styles.circuit, { color: theme.iconColor }]}
                    numberOfLines={1}
                >
                    {race.circuit}
                </AppText>
                <AppText style={[styles.location, { color: theme.iconColor }]}>
                    {race.locality}, {race.country}
                </AppText>
                <AppText style={styles.date}>
                    {start
                        ? `${formatLocalDate(start)} · ${formatLocalTime(start)}`
                        : dateLabel}
                </AppText>
                <SessionTimes
                    sessions={race.sessions}
                    raceStartsAt={race.startsAt}
                    dimPast={isNextRace}
                    onToggle={onSessionToggle}
                />
            </Card>
        </View>
    );
}

const Calendar = () => {
    const theme = useTheme();
    const [selectedYear, setSelectedYear] = useState(String(CURRENT_YEAR));
    const {
        selector,
        toggleSelector,
        closeSelector,
        dropdownTop,
        onControlsLayout,
    } = useSelectorDropdown(64);

    const { races, loading, error, refetch } = useCalendar(selectedYear);
    const { refreshing, handleRefresh } = useRefreshing(refetch);

    const today = localDateString();

    const nextRound =
        selectedYear === String(CURRENT_YEAR)
            ? races.find((r) => r.date >= today)?.round
            : null;

    const { scrollRef, scrollToTop } = useScrollToTop();
    const cardPos = useRef({}); // { [round]: { y, h } }
    const viewportH = useRef(0);
    const contentH = useRef(0);
    const scrolledForYear = useRef(null);
    const scrollY = useRef(0);
    const expandedRound = useRef(null);

    const scrollToNext = useCallback(() => {
        if (nextRound == null || scrolledForYear.current === selectedYear)
            return;

        const pos = cardPos.current[nextRound];
        if (!pos || !viewportH.current || !contentH.current) return;

        const centered = pos.y + pos.h / 2 - viewportH.current / 2;
        const maxScroll = Math.max(0, contentH.current - viewportH.current);
        // Clamp the centered offset so the card never scrolls past either end.
        const target = Math.min(Math.max(0, centered), maxScroll);

        scrollRef.current?.scrollTo({ y: target, animated: false });
        scrolledForYear.current = selectedYear;
    }, [nextRound, selectedYear, scrollRef]);

    useEffect(() => {
        if (loading || nextRound == null) return;
        // Wait a tick so card layouts have been measured before scrolling.
        const timer = setTimeout(scrollToNext, 15);
        return () => clearTimeout(timer);
    }, [loading, nextRound, selectedYear, scrollToNext]);

    const handleYearChange = (year) => {
        // Layout positions belong to the old year's list, so clear them before switching.
        cardPos.current = {};
        contentH.current = 0;
        scrolledForYear.current = null;
        scrollToTop();
        setSelectedYear(year);
    };

    const handleCardLayout = (event, round) => {
        const { y, height } = event.nativeEvent.layout;
        cardPos.current[round] = { y, h: height };
        if (expandedRound.current === round) {
            expandedRound.current = null;
            const bottom = y + height;
            const viewBottom = scrollY.current + viewportH.current;
            if (bottom > viewBottom) {
                const target = Math.min(
                    bottom - viewportH.current,
                    y - Spacing.sm,
                );
                scrollRef.current?.scrollTo({
                    y: Math.max(0, target),
                    animated: true,
                });
            }
        }
    };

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
                        styles.yearBar,
                        { borderBottomColor: theme.border },
                    ]}
                >
                    <DropdownButton
                        label={selectedYear}
                        accessibilityLabel={`Select year, currently ${selectedYear}`}
                        onPress={() => toggleSelector("year")}
                        isOpen={selector === "year"}
                    />
                </View>
            </View>

            <RefreshScrollView
                scrollRef={scrollRef}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                onLayout={(event) => {
                    viewportH.current = event.nativeEvent.layout.height;
                }}
                onContentSizeChange={(_, contentHeight) => {
                    contentH.current = contentHeight;
                }}
                onScroll={(event) => {
                    scrollY.current = event.nativeEvent.contentOffset.y;
                }}
                scrollEventThrottle={16}
            >
                {loading && (
                    <AppText>Loading {selectedYear} calendar...</AppText>
                )}
                {error && (
                    <>
                        <AppText>
                            Couldn’t load the {selectedYear} calendar
                        </AppText>
                        <RetryButton onPress={refetch} />
                    </>
                )}

                {!loading && !error && races.length === 0 && (
                    <AppText>No races found for {selectedYear}.</AppText>
                )}

                {!loading &&
                    !error &&
                    races.map((race) => (
                        <RaceCard
                            key={race.round}
                            race={race}
                            theme={theme}
                            isNextRace={race.round === nextRound}
                            // Only dim past races when there is an upcoming race to contrast with.
                            shouldDim={race.date < today && nextRound != null}
                            onLayout={(event) =>
                                handleCardLayout(event, race.round)
                            }
                            onSessionToggle={(isOpen) => {
                                expandedRound.current = isOpen
                                    ? race.round
                                    : null;
                            }}
                        />
                    ))}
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
                    top={dropdownTop}
                    onClose={closeSelector}
                    title="Select year"
                    options={YEAR_OPTIONS}
                    selectedValue={selectedYear}
                    onSelect={(newYear) => {
                        handleYearChange(newYear);
                        closeSelector();
                    }}
                    searchPlaceholder="Search years"
                />
            )}
        </View>
    );
};

export default Calendar;

const styles = StyleSheet.create({
    yearBar: {
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.ml,
        borderBottomWidth: 1,
    },
    card: {
        marginBottom: 15,
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 6,
    },
    roundLabel: {
        color: Colors.primary,
        fontSize: 14,
        fontWeight: "700",
        letterSpacing: 1,
    },
    raceName: {
        fontSize: 16,
    },
    badges: {
        flexDirection: "row",
        gap: Spacing.sm,
        alignItems: "center",
    },
    badge: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: 3,
        borderRadius: 6,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: "700",
    },
    circuit: {
        fontSize: 13,
        lineHeight: 16,
        marginTop: 4,
    },
    // Location sits tighter under the circuit name than the circuit
    // sits under the race title above it.
    location: {
        fontSize: 13,
        lineHeight: 16,
        marginTop: 0,
    },
    date: {
        fontSize: 13,
        fontWeight: "600",
        marginTop: 6,
    },
});
