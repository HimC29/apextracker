import { useState, useCallback } from "react";
import { StyleSheet, ScrollView, RefreshControl } from "react-native";
import { Spacing, Colors } from "../constants/Theme";
import { useTheme } from "../hooks/useTheme";
import { useF1Data } from "../context/F1Context";

export default function RefreshScrollView({
    children,
    contentContainerStyle,
    refreshing,
    onRefresh,
    scrollRef,
    onLayout,
    onContentSizeChange,
}) {
    const theme = useTheme();
    const { refreshAll } = useF1Data();
    const [localRefreshing, setLocalRefreshing] = useState(false);

    const handleRefresh = useCallback(async () => {
        if (onRefresh) {
            await onRefresh();
            return;
        }
        setLocalRefreshing(true);
        await refreshAll();
        setLocalRefreshing(false);
    }, [onRefresh, refreshAll]);

    const isRefreshing = refreshing !== undefined ? refreshing : localRefreshing;

    return (
        <ScrollView
            ref={scrollRef}
            style={{ flex: 1 }}
            onLayout={onLayout}
            onContentSizeChange={onContentSizeChange}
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
