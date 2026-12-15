// Outlined SPRINT badge marking sprint-weekend races (Calendar cards and the History GP selector).
import { StyleSheet, View } from "react-native";
import { Colors, Spacing } from "../constants/Theme";
import AppText from "./AppText";

export default function SprintBadge() {
    return (
        <View style={styles.badge}>
            <AppText style={styles.badgeText}>SPRINT</AppText>
        </View>
    );
}

const styles = StyleSheet.create({
    badge: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: 2,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: Colors.primary,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: "700",
        color: Colors.primary,
    },
});
