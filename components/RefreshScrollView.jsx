import { StyleSheet, ScrollView, RefreshControl } from "react-native";
import { Spacing, Colors } from "../constants/Theme";
import { useTheme } from "../hooks/useTheme";
import { useF1Data } from "../context/F1Context";

export default function RefreshScrollView({
    children,
    contentContainerStyle,
    refreshing,
    onRefresh,
}) {
    const theme = useTheme();
    const { refreshing: defaultRefreshing, refreshAll } = useF1Data();

    const isRefreshing = refreshing !== undefined ? refreshing : defaultRefreshing;
    const handleRefresh = onRefresh || refreshAll;

    return (
        <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={[styles.container, contentContainerStyle]}
            refreshControl={
                <RefreshControl
                    refreshing={isRefreshing}
                    onRefresh={handleRefresh}
                    tintColor={Colors.primary}
                    colors={[Colors.primary]}
                    progressBackgroundColor={theme.uiBackground}
                />
            }
        >
            {children}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: Spacing.ml,
        flexGrow: 1,
    },
});
