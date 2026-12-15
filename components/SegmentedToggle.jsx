// Segmented control for switching between mutually exclusive options.
import { StyleSheet, View, Pressable } from "react-native";
import { useTheme } from "../hooks/useTheme";
import { Spacing, Colors } from "../constants/Theme";
import AppText from "./AppText";

export default function SegmentedToggle({
    options,
    value,
    onChange,
    style,
    compact = false,
}) {
    const theme = useTheme();

    return (
        <View
            style={[
                styles.container,
                compact && styles.containerCompact,
                { backgroundColor: theme.uiBackground },
                style,
            ]}
        >
            {options.map((option) => {
                const isActive = option.value === value;
                return (
                    <Pressable
                        key={option.value}
                        onPress={() => onChange(option.value)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isActive }}
                        accessibilityLabel={option.label}
                        // Compact segments are shorter, so expand the vertical touch target only.
                        hitSlop={compact ? { top: 10, bottom: 10 } : undefined}
                        style={[
                            styles.button,
                            compact && styles.buttonCompact,
                            isActive && { backgroundColor: Colors.primary },
                        ]}
                    >
                        <AppText
                            style={[
                                styles.text,
                                compact && styles.textCompact,
                                // Active segment has a solid brand fill, so force white for contrast.
                                { color: isActive ? "#FFFFFF" : theme.text },
                            ]}
                        >
                            {option.label}
                        </AppText>
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        borderRadius: 10,
        padding: 4,
        marginBottom: Spacing.md,
    },
    // Compact variant keeps the same layout but uses less vertical space.
    containerCompact: {
        borderRadius: 8,
        padding: 2,
    },
    button: {
        flex: 1,
        paddingVertical: Spacing.sm,
        borderRadius: 8,
        alignItems: "center",
    },
    buttonCompact: {
        paddingVertical: Spacing.xs,
        borderRadius: 6,
    },
    text: {
        fontWeight: "700",
        fontSize: 14,
    },
    textCompact: {
        fontSize: 13,
    },
});
