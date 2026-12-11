// Segmented control for switching between mutually exclusive options.
import { StyleSheet, View, Pressable } from "react-native";
import { useTheme } from "../hooks/useTheme";
import { Spacing, Colors } from "../constants/Theme";
import AppText from "./AppText";

export default function SegmentedToggle({ options, value, onChange, style }) {
    const theme = useTheme();

    return (
        <View style={[styles.container, { backgroundColor: theme.uiBackground }, style]}>
            {options.map((option) => {
                const isActive = option.value === value;
                return (
                    <Pressable
                        key={option.value}
                        onPress={() => onChange(option.value)}
                        style={[
                            styles.button,
                            isActive && { backgroundColor: Colors.primary },
                        ]}
                    >
                        <AppText
                            style={[
                                styles.text,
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
    button: {
        flex: 1,
        paddingVertical: Spacing.sm,
        borderRadius: 8,
        alignItems: "center",
    },
    text: {
        fontWeight: "700",
        fontSize: 14,
    },
});
