// ScrollView wrapper that provides pull-to-refresh, defaulting to a full F1 data refresh.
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
    onScroll,
    scrollEventThrottle,
}) {
    const theme = useTheme();
    const { refreshAll } = useF1Data();
    const [localRefreshing, setLocalRefreshing] = useState(false);

    const handleRefresh = useCallback(async () => {
        // Callers can supply their own refresh handler; otherwise refresh all shared F1 data.
        if (onRefresh) {
            await onRefresh();
            return;
        }
        setLocalRefreshing(true);
        try {
            await refreshAll();
        } finally {
            setLocalRefreshing(false);
        }
    }, [onRefresh, refreshAll]);

    // Let a parent control the spinner while still supporting refreshes handled here.
    const isRefreshing =
        refreshing !== undefined ? refreshing : localRefreshing;

    return (
        <ScrollView
            ref={scrollRef}
            style={{ flex: 1 }}
            onLayout={onLayout}
            onContentSizeChange={onContentSizeChange}
            onScroll={onScroll}
            scrollEventThrottle={scrollEventThrottle}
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
