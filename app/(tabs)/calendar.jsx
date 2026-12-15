// Calendar tab: lets the user pick a season and highlights/auto-scrolls to the next race.
import { useState, useCallback, useRef, useEffect } from "react";
import { StyleSheet, ScrollView, View, Pressable } from "react-native";

import { Spacing, Colors } from "../../constants/Theme";
import { useTheme } from "../../hooks/useTheme";
import { useCalendar } from "../../hooks/useCalendar";
import AppText from "../../components/AppText";
import Card from "../../components/Card";
import SessionTimes from "../../components/SessionTimes";
import RefreshScrollView from "../../components/RefreshScrollView";
import {
    formatLocalDate,
    formatLocalTime,
    localDateString,
} from "../../utils/time";

const CURRENT_YEAR = new Date().getFullYear();
// The first world championship was 1950, so 1949 is the exclusive lower bound.
const YEARS = Array.from({ length: CURRENT_YEAR - 1949 }, (_, i) =>
    String(CURRENT_YEAR - i),
);

const formatDate = (dateStr) =>
    // Append midnight so the date is parsed in local time instead of UTC.
    new Date(`${dateStr}T00:00:00`).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
    });

const Calendar = () => {
    const theme = useTheme();
    const [selectedYear, setSelectedYear] = useState(String(CURRENT_YEAR));
    const [refreshing, setRefreshing] = useState(false);

    const { races, loading, error, refetch } = useCalendar(selectedYear);

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        await refetch();
        setRefreshing(false);
    }, [refetch]);

    const today = localDateString();

    const nextRound =
        selectedYear === String(CURRENT_YEAR)
            ? races.find((r) => r.date >= today)?.round
            : null;

    const scrollRef = useRef(null);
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
    }, [nextRound, selectedYear]);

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
        scrollRef.current?.scrollTo({ y: 0, animated: false });
        setSelectedYear(year);
    };

    return (
        <View style={[styles.screen, { backgroundColor: theme.background }]}>
            <View style={[styles.yearBar, { borderBottomColor: theme.border }]}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.yearRow}
                >
                    {YEARS.map((year) => {
                        const isActive = year === selectedYear;
                        return (
                            <Pressable
                                key={year}
                                onPress={() => handleYearChange(year)}
                                style={[
                                    styles.yearPill,
                                    {
                                        backgroundColor: isActive
                                            ? Colors.primary
                                            : theme.uiBackground,
                                    },
                                ]}
                            >
                                <AppText
                                    style={[
                                        styles.yearText,
                                        {
                                            color: isActive
                                                ? "#FFFFFF"
                                                : theme.text,
                                        },
                                    ]}
                                >
                                    {year}
                                </AppText>
                            </Pressable>
                        );
                    })}
                </ScrollView>
            </View>

            <RefreshScrollView
                scrollRef={scrollRef}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                onLayout={(e) => {
                    viewportH.current = e.nativeEvent.layout.height;
                }}
                onContentSizeChange={(_, h) => {
                    contentH.current = h;
                }}
                onScroll={(e) => {
                    scrollY.current = e.nativeEvent.contentOffset.y;
                }}
                scrollEventThrottle={16}
            >
                {loading && (
                    <AppText>Loading {selectedYear} calendar...</AppText>
                )}
                {error && (
                    <AppText>Couldn’t load the {selectedYear} calendar</AppText>
                )}

                {!loading && !error && races.length === 0 && (
                    <AppText>No races found for {selectedYear}.</AppText>
                )}

                {!loading &&
                    !error &&
                    races.map((race) => {
                        const isPast = race.date < today;
                        // Only dim past races when there is an upcoming race to contrast with.
                        const shouldDim = isPast && nextRound != null;
                        const start = race.startsAt
                            ? new Date(race.startsAt)
                            : null;
                        return (
                            <View
                                key={race.round}
                                onLayout={(e) => {
                                    const { y, height } = e.nativeEvent.layout;
                                    cardPos.current[race.round] = {
                                        y,
                                        h: height,
                                    };
                                    if (expandedRound.current === race.round) {
                                        expandedRound.current = null;
                                        const bottom = y + height;
                                        const viewBottom =
                                            scrollY.current + viewportH.current;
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
                                }}
                            >
                                <Card
                                    style={[
                                        styles.card,
                                        race.round === nextRound && {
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
                                            {race.sessions?.some(
                                                (session) =>
                                                    session.name === "Sprint",
                                            ) && (
                                                <View
                                                    style={[
                                                        styles.badge,
                                                        styles.sprintBadge,
                                                    ]}
                                                >
                                                    <AppText
                                                        style={[
                                                            styles.badgeText,
                                                            {
                                                                color: Colors.primary,
                                                            },
                                                        ]}
                                                    >
                                                        SPRINT
                                                    </AppText>
                                                </View>
                                            )}
                                            {race.round === nextRound && (
                                                <View
                                                    style={[
                                                        styles.badge,
                                                        {
                                                            backgroundColor:
                                                                Colors.primary,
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
                                        style={[
                                            styles.circuit,
                                            { color: theme.iconColor },
                                        ]}
                                        numberOfLines={1}
                                    >
                                        {race.circuit}
                                    </AppText>
                                    <AppText
                                        style={[
                                            styles.circuit,
                                            { color: theme.iconColor },
                                        ]}
                                    >
                                        {race.locality}, {race.country}
                                    </AppText>
                                    <AppText style={styles.date}>
                                        {start
                                            ? `${formatLocalDate(start)} · ${formatLocalTime(start)}`
                                            : formatDate(race.date)}
                                    </AppText>
                                    <SessionTimes
                                        sessions={race.sessions}
                                        raceStartsAt={race.startsAt}
                                        dimPast={race.round === nextRound}
                                        onToggle={(isOpen) => {
                                            expandedRound.current = isOpen
                                                ? race.round
                                                : null;
                                        }}
                                    />
                                </Card>
                            </View>
                        );
                    })}
            </RefreshScrollView>
        </View>
    );
};

export default Calendar;

const styles = StyleSheet.create({
    screen: {
        flex: 1,
    },
    yearBar: {
        paddingVertical: Spacing.md,
        borderBottomWidth: 1,
    },
    yearRow: {
        gap: Spacing.sm,
        paddingHorizontal: Spacing.ml,
        alignItems: "center",
    },
    yearPill: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: 20,
    },
    yearText: {
        fontWeight: "700",
        fontSize: 13,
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
    sprintBadge: {
        backgroundColor: "transparent",
        borderWidth: 1,
        borderColor: Colors.primary,
        paddingVertical: 2,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: "700",
    },
    circuit: {
        fontSize: 13,
        marginTop: 4,
    },
    date: {
        fontSize: 13,
        fontWeight: "600",
        marginTop: 6,
    },
});
