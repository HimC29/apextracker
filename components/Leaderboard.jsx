// Generic leaderboard list rendered inside a Card, with optional subtext and right-aligned values.
import { memo } from "react";
import { StyleSheet, View } from "react-native";
import { useTheme } from "../hooks/useTheme";
import { Spacing } from "../constants/Theme";
import AppText from "./AppText";
import Card from "./Card";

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
                    <AppText style={[styles.pos, compact && styles.posCompact]}>
                        {item.pos}
                    </AppText>

                    <View style={styles.driverContainer}>
                        <AppText style={styles.driver}>{item.driver}</AppText>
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
