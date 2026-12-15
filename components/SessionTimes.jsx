// Expandable session-time list shown inside each calendar race card.
import { useState } from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Spacing } from "../constants/Theme";
import { useTheme } from "../hooks/useTheme";
import {
    formatLocalDayLong,
    formatLocalTime,
    getTimezoneLabel,
    localDateString,
} from "../utils/time";
import AppText from "./AppText";

const EMPHASIZED_SESSIONS = new Set([
    "Qualifying",
    "Sprint",
    "Sprint Qualifying",
    "Race",
]);

export default function SessionTimes({
    sessions,
    raceStartsAt,
    dimPast = false,
    onToggle,
}) {
    const theme = useTheme();
    const [open, setOpen] = useState(false);
    const timezoneLabel = getTimezoneLabel();

    const allSessions = [
        ...(sessions ?? []),
        ...(raceStartsAt ? [{ name: "Race", startsAt: raceStartsAt }] : []),
    ].sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));

    if (allSessions.length === 0) return null;

    const days = allSessions.reduce((groups, session) => {
        const start = new Date(session.startsAt);
        const key = localDateString(start);
        if (!groups[key]) {
            groups[key] = { date: start, sessions: [] };
        }
        groups[key].sessions.push(session);
        return groups;
    }, {});

    return (
        <View style={[styles.container, { borderTopColor: theme.border }]}>
            <Pressable
                onPress={() => {
                    const next = !open;
                    setOpen(next);
                    onToggle?.(next);
                }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={styles.header}
            >
                <AppText
                    style={[styles.headerText, { color: theme.iconColor }]}
                >
                    Session times
                </AppText>
                <Ionicons
                    name={open ? "chevron-up" : "chevron-down"}
                    size={16}
                    color={theme.iconColor}
                />
            </Pressable>

            {open && (
                <View>
                    {Object.values(days).map((day, index) => (
                        <View key={localDateString(day.date)}>
                            <AppText
                                style={[
                                    styles.day,
                                    index > 0 && styles.dayGroup,
                                    { color: theme.iconColor },
                                ]}
                            >
                                {formatLocalDayLong(day.date)}
                            </AppText>
                            {day.sessions.map((session) => {
                                const start = new Date(session.startsAt);
                                const isEmphasized = EMPHASIZED_SESSIONS.has(
                                    session.name,
                                );
                                const isPast = dimPast && start < new Date();
                                return (
                                    <View
                                        key={session.name}
                                        style={[
                                            styles.row,
                                            isPast && styles.past,
                                        ]}
                                    >
                                        <AppText
                                            style={[
                                                styles.name,
                                                {
                                                    color: isEmphasized
                                                        ? theme.title
                                                        : theme.text,
                                                    fontWeight: isEmphasized
                                                        ? "700"
                                                        : "400",
                                                },
                                            ]}
                                        >
                                            {session.name}
                                        </AppText>
                                        <AppText
                                            style={[
                                                styles.time,
                                                { color: theme.text },
                                            ]}
                                        >
                                            {formatLocalTime(start)}
                                        </AppText>
                                    </View>
                                );
                            })}
                        </View>
                    ))}
                    <AppText
                        style={[styles.footer, { color: theme.iconColor }]}
                    >
                        {timezoneLabel
                            ? `Times shown in your local time (${timezoneLabel})`
                            : "Times shown in your local time"}
                    </AppText>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: Spacing.sm,
        paddingTop: Spacing.sm,
        borderTopWidth: 1,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingTop: Spacing.sm,
    },
    headerText: {
        fontSize: 13,
        fontWeight: "600",
    },
    day: {
        fontSize: 11,
        letterSpacing: 1,
        marginTop: Spacing.sm,
        textTransform: "uppercase",
    },
    dayGroup: {
        marginTop: Spacing.md,
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: Spacing.xs,
    },
    name: {
        fontSize: 14,
    },
    time: {
        width: 52,
        fontSize: 13,
        fontVariant: ["tabular-nums"],
        textAlign: "right",
    },
    past: {
        opacity: 0.5,
    },
    footer: {
        fontSize: 11,
        marginTop: Spacing.sm,
    },
});
