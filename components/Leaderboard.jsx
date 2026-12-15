// Generic leaderboard list rendered inside a Card, with optional subtext and right-aligned values.
import { memo } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../hooks/useTheme";
import { Colors, Spacing } from "../constants/Theme";
import AppText from "./AppText";
import Card from "./Card";
import FastestLapIcon from "./FastestLapIcon";

// Colour for positions gained; losses use the brand red.
const GAINED_COLOR = "#2FA84F";

// Memoized on export: callers pass memoized items, so identical props can skip re-rendering every row.
function Leaderboard({ label, items = [], compact = false }) {
    const theme = useTheme();

    return (
        <Card label={label}>
            {items.map((item, index) => (
                <View
                    // Shared-drive seasons can repeat a position, so combine pos, driver, and index.
                    key={`${item.pos}-${item.driver}-${index}`}
                    style={[
                        styles.row,
                        // Compact mode trims row spacing so more positions fit on screen.
                        compact && styles.rowCompact,
                        // Separators belong between rows only, not after the last one.
                        index !== items.length - 1 && {
                            borderBottomWidth: 1,
                            borderBottomColor: theme.uiBackground,
                        },
                    ]}
                >
                    <AppText
                        style={[
                            styles.pos,
                            compact && styles.posCompact,
                            // Retired drivers are greyed out; the status text on the right stays full contrast.
                            item.retired && { color: theme.iconColor },
                        ]}
                    >
                        {item.pos}
                    </AppText>

                    <View style={styles.driverContainer}>
                        <View style={styles.driverRow}>
                            <AppText
                                style={[
                                    styles.driver,
                                    item.retired && {
                                        color: theme.iconColor,
                                    },
                                ]}
                            >
                                {item.driver}
                            </AppText>
                            {item.hasFastestLap && (
                                <View style={styles.fastestLapIcon}>
                                    <FastestLapIcon size={compact ? 14 : 16} />
                                </View>
                            )}
                        </View>
                        {(item.subtext || item.positionsGained != null) && (
                            <View style={styles.subtextRow}>
                                {item.subtext && (
                                    <AppText
                                        style={[
                                            styles.subtext,
                                            compact && styles.subtextCompact,
                                            { color: theme.iconColor },
                                        ]}
                                    >
                                        {item.subtext}
                                    </AppText>
                                )}
                                {item.positionsGained != null && (
                                    <AppText
                                        style={[
                                            styles.subtext,
                                            compact && styles.subtextCompact,
                                            {
                                                color:
                                                    item.positionsGained > 0
                                                        ? GAINED_COLOR
                                                        : Colors.primary,
                                                marginLeft: item.subtext
                                                    ? Spacing.xs
                                                    : 0,
                                            },
                                        ]}
                                    >
                                        {item.positionsGained > 0
                                            ? `▲${item.positionsGained}`
                                            : `▼${Math.abs(item.positionsGained)}`}
                                    </AppText>
                                )}
                            </View>
                        )}
                    </View>

                    <View style={styles.rightContainer}>
                        {item.rightText && (
                            <AppText style={styles.rightText}>
                                {item.rightText}
                            </AppText>
                        )}
                        {item.rightSubtext && (
                            <AppText
                                style={[
                                    styles.rightSubtext,
                                    compact && styles.rightSubtextCompact,
                                    { color: theme.iconColor },
                                ]}
                            >
                                {item.rightSubtext}
                            </AppText>
                        )}
                    </View>
                </View>
            ))}
        </Card>
    );
}

export default memo(Leaderboard);

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: Spacing.sm,
    },
    rowCompact: {
        paddingVertical: Spacing.xs,
    },
    pos: {
        width: 22,
        marginRight: Spacing.md,
        textAlign: "center",
        fontWeight: "700",
        fontSize: 15,
    },
    posCompact: {
        marginRight: Spacing.sm,
    },
    driverContainer: {
        flex: 1,
        paddingRight: Spacing.sm,
    },
    driverRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    subtextRow: {
        flexDirection: "row",
        alignItems: "baseline",
    },
    fastestLapIcon: {
        marginLeft: Spacing.xs,
    },
    driver: {
        fontSize: 15,
        fontWeight: "600",
    },
    subtext: {
        fontSize: 12,
        marginTop: 2,
    },
    subtextCompact: {
        marginTop: 0,
    },
    rightContainer: {
        alignItems: "flex-end",
    },
    rightText: {
        fontSize: 13,
        fontWeight: "700",
    },
    rightSubtext: {
        fontSize: 11,
        marginTop: 2,
    },
    rightSubtextCompact: {
        marginTop: 0,
    },
});
