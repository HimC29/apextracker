// Compact standings card that previews the top three entries and links to the full list.
import { View, StyleSheet } from "react-native";
import Card from "./Card";
import AppText from "./AppText";
import RetryButton from "./RetryButton";
import { Spacing, Colors } from "../constants/Theme";

export default function LeaderboardCard({
    label,
    items,
    loading,
    error,
    errorMessage,
    onRetry,
    theme,
    onPress,
    style,
}) {
    // Keep the home-screen card compact; the full standings live on their own screen.
    const previewItems = items ? items.slice(0, 3) : [];

    return (
        <Card label={label} onPress={onPress} style={style}>
            {loading && <AppText>Loading...</AppText>}
            {error && (
                <>
                    <AppText>{errorMessage}</AppText>
                    {onRetry && <RetryButton onPress={onRetry} />}
                </>
            )}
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
                            <AppText
                                style={[styles.pos, { color: theme.title }]}
                            >
                                {item.pos}
                            </AppText>

                            <View style={styles.driverContainer}>
                                <AppText style={styles.driver}>
                                    {item.driver}
                                </AppText>
                                {item.constructor && (
                                    <AppText
                                        style={[
                                            styles.subtext,
                                            { color: theme.iconColor },
                                        ]}
                                    >
                                        {item.constructor}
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
                                            { color: theme.iconColor },
                                        ]}
                                    >
                                        {item.rightSubtext}
                                    </AppText>
                                )}
                            </View>
                        </View>
                    ))}

                    {onPress && (
                        <AppText style={styles.viewAll}>View all →</AppText>
                    )}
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
    viewAll: {
        color: Colors.primary,
        fontSize: 12,
        fontWeight: "700",
        marginTop: Spacing.sm,
        marginLeft: 24,
    },
});
