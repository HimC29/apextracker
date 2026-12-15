// Themed card surface that becomes a Pressable when an onPress handler is supplied.
import { StyleSheet, Text, View, Pressable } from "react-native";
import { useTheme } from "../hooks/useTheme";
import { Colors } from "../constants/Theme";

const Card = ({ label, onPress, children, style }) => {
    const theme = useTheme();
    const styles = createStyles(theme);

    const content = (
        <>
            {label && <Text style={styles.label}>{label}</Text>}
            {children}
        </>
    );

    if (onPress) {
        return (
            <Pressable
                onPress={onPress}
                style={({ pressed }) => [
                    styles.card,
                    style,
                    pressed && { opacity: 0.75 },
                ]}
            >
                {content}
            </Pressable>
        );
    }

    return <View style={[styles.card, style]}>{content}</View>;
};

export default Card;

// Built per theme because the palette changes with light/dark mode.
const createStyles = (theme) =>
    StyleSheet.create({
        card: {
            backgroundColor: theme.uiBackground,
            borderRadius: 12,
            padding: 16,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: theme.border,
        },
        label: {
            color: Colors.primary,
            fontSize: 14,
            fontWeight: "700",
            letterSpacing: 1,
            textTransform: "uppercase",
            marginBottom: 8,
        },
    });
