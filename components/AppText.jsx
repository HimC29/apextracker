// Theme-aware Text wrapper that applies base typography and an optional title variant.
import { Text } from "react-native";
import { useTheme } from "../hooks/useTheme";

const AppText = ({ title, style, ...props }) => {
    const theme = useTheme();
    return (
        <Text
            style={[
                { color: title ? theme.title : theme.text, fontSize: 14 },
                title && { fontSize: 24, fontWeight: "700" },
                // Caller styles go last so they can override the defaults.
                style,
            ]}
            {...props}
        />
    );
};

export default AppText;
