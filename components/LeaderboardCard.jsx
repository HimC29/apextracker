import { View, StyleSheet } from "react-native";
import Card from "./Card";
import AppText from "./AppText";
import { Spacing } from "../constants/Theme";

export default function LeaderboardCard({ label, items, loading, error, errorMessage, theme, style }) {
    return (
        <Card label={label} style={style}>
            {loading && <AppText>Loading...</AppText>}
            {error && <AppText>{errorMessage}</AppText>}
            {items && items.length > 0 && (
                <View style={{ gap: Spacing.xs }}>
                    {items.slice(0, 3).map((item) => (
                        <View key={item.pos} style={styles.row}>
                            <AppText style={[styles.pos, { color: theme.title }]}>{item.pos}</AppText>
                            <AppText style={styles.driver}>{item.driver}</AppText>
                            {item.rightText && <AppText style={styles.pts}>{item.rightText}</AppText>}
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
    },
    pos: {
        width: 24,
        fontWeight: "bold",
    },
    driver: {
        flex: 1,
    },
    pts: {
        opacity: 0.7,
    },
});