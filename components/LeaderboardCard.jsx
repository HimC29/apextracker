import { View, StyleSheet } from "react-native";
import Card from "./Card";
import AppText from "./AppText";
import { Spacing } from "../constants/Theme";

export default function LeaderboardCard({ label, items, loading, error, errorMessage, theme, style }) {
    const previewItems = items ? items.slice(0, 3) : [];

    return (
        <Card label={label} style={style}>
            {loading && <AppText>Loading...</AppText>}
            {error && <AppText>{errorMessage}</AppText>}
            {previewItems.length > 0 && (
                <View>
                    {previewItems.map((item, index) => (
                        <View
                            key={item.pos}
                            style={[
                                styles.row,
                                index !== previewItems.length - 1 && {
                                    borderBottomWidth: 1,
                                    borderBottomColor: theme.uiBackground,
                                },
                            ]}
                        >
                            <AppText style={[styles.pos, { color: theme.title }]}>
                                {item.pos}
                            </AppText>

                            <View style={styles.driverContainer}>
                                <AppText style={styles.driver}>{item.driver}</AppText>
                                {item.constructor && (
                                    <AppText style={[styles.subtext, { color: theme.iconColor }]}>
                                        {item.constructor}
                                    </AppText>
                                )}
                            </View>

                            <View style={styles.rightContainer}>
                                {item.rightText && (
                                    <AppText style={styles.rightText}>{item.rightText}</AppText>
                                )}
                                {item.rightSubtext && (
                                    <AppText style={[styles.rightSubtext, { color: theme.iconColor }]}>
                                        {item.rightSubtext}
                                    </AppText>
                                )}
                            </View>
                        </View>
                    ))}
                </View>
            )}
        </Card>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: Spacing.xs,
    },
    pos: {
        width: 24,
        fontWeight: "700",
        fontSize: 14,
    },
    driverContainer: {
        flex: 1,
        paddingRight: Spacing.sm,
    },
    driver: {
        fontSize: 14,
        fontWeight: "600",
    },
    subtext: {
        fontSize: 11,
        marginTop: 1,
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
        marginTop: 1,
    },
});
