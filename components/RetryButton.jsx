// Brand-red pill button shown under load-error messages to trigger a refetch.
import { Pressable, StyleSheet } from "react-native";
import { Colors, Spacing } from "../constants/Theme";
import AppText from "./AppText";

export default function RetryButton({ onPress }) {
    return (
        <Pressable
            style={styles.button}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel="Retry"
        >
            <AppText style={styles.text}>Retry</AppText>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        alignSelf: "flex-start",
        backgroundColor: Colors.primary,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: 20,
        marginTop: Spacing.sm,
    },
    text: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 13,
    },
});
