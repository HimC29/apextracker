// Pill-shaped dropdown trigger button (year/GP selectors), with a
// chevron that flips while its dropdown panel is open.
import { Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { Spacing } from "../constants/Theme";
import { useTheme } from "../hooks/useTheme";
import AppText from "./AppText";

export default function DropdownButton({
    label,
    accessibilityLabel,
    onPress,
    disabled = false,
    wide = false,
    opacity,
    isOpen,
}) {
    const theme = useTheme();

    return (
        <Pressable
            style={[
                styles.dropdownButton,
                wide ? styles.dropdownButtonWide : styles.yearButton,
                {
                    backgroundColor: theme.uiBackground,
                    ...(opacity !== undefined ? { opacity } : null),
                },
            ]}
            onPress={onPress}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel}
        >
            <AppText
                numberOfLines={wide ? 1 : undefined}
                ellipsizeMode={wide ? "tail" : undefined}
                style={[
                    styles.dropdownText,
                    wide && styles.dropdownButtonWideText,
                ]}
            >
                {label}
            </AppText>
            <Ionicons
                name={isOpen ? "chevron-up" : "chevron-down"}
                size={16}
                color={theme.iconColor}
            />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    dropdownButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: 20,
    },
    yearButton: {
        width: 108,
    },
    dropdownButtonWide: {
        flex: 1,
    },
    dropdownText: {
        fontWeight: "700",
        fontSize: 13,
    },
    dropdownButtonWideText: {
        flex: 1,
        marginRight: Spacing.xs,
    },
});
