// Horizontal row of pill buttons used for season and race selection.
import { StyleSheet, ScrollView, Pressable } from "react-native";
import { Spacing, Colors } from "../constants/Theme";
import { useTheme } from "../hooks/useTheme";
import AppText from "./AppText";

export default function PillRow({ options, value, onChange, compact = false }) {
    const theme = useTheme();

    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.row}
        >
            {options.map((option) => {
                const isActive = option.value === value;
                return (
                    <Pressable
                        key={option.value}
                        onPress={() => onChange(option.value)}
                        // Compact pills are shorter, so grow the touch target without adding height.
                        hitSlop={
                            compact
                                ? { top: 10, bottom: 10, left: 4, right: 4 }
                                : undefined
                        }
                        style={[
                            styles.pill,
                            // Compact mode tightens the pill for dense toolbars without shrinking text.
                            compact && styles.pillCompact,
                            {
                                backgroundColor: isActive
                                    ? Colors.primary
                                    : theme.uiBackground,
                            },
                        ]}
                    >
                        <AppText
                            style={[
                                styles.text,
                                { color: isActive ? "#FFFFFF" : theme.text },
                            ]}
                        >
                            {option.label}
                        </AppText>
                    </Pressable>
                );
            })}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    row: {
        gap: Spacing.sm,
        paddingHorizontal: Spacing.ml,
        alignItems: "center",
    },
    pill: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: 20,
    },
    pillCompact: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
    },
    text: {
        fontWeight: "700",
        fontSize: 13,
    },
});
