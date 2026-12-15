// Anchored dropdown panel for long option lists (years, races), shown
// below the History toolbar. The toolbar buttons stay pressable while
// open, so pressing the same button again (or the other one) toggles
// or switches the panel.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    FlatList,
    Pressable,
    StyleSheet,
    TextInput,
    useWindowDimensions,
    View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { Colors, Spacing } from "../constants/Theme";
import { useTheme } from "../hooks/useTheme";
import AppText from "./AppText";

export default function SelectorDropdown({
    top,
    onClose,
    title,
    options,
    selectedValue,
    onSelect,
    searchPlaceholder,
}) {
    const theme = useTheme();
    const { height: windowHeight } = useWindowDimensions();
    const [query, setQuery] = useState("");
    const listRef = useRef(null);

    const filteredOptions = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return options;
        return options.filter((option) =>
            `${option.label} ${option.sublabel ?? ""} ${option.search ?? ""}`
                .toLowerCase()
                .includes(q),
        );
    }, [options, query]);

    // Position the list so the selected option is centred in the viewport.
    // The first/last options cannot be centred (there is nothing beyond
    // them), so they naturally clamp to the top/bottom instead.
    const scrollToSelected = useCallback(() => {
        const index = options.findIndex(
            (option) => option.value === selectedValue,
        );
        if (index < 0 || !listRef.current) return;
        listRef.current.scrollToIndex({
            index,
            viewPosition: 0.5,
            animated: false,
        });
    }, [options, selectedValue]);

    useEffect(() => {
        scrollToSelected();
    }, [scrollToSelected]);

    const handleSelect = (value) => {
        setQuery("");
        onSelect(value);
    };

    return (
        <View
            style={[
                styles.dropdown,
                {
                    top,
                    maxHeight: windowHeight * 0.6,
                    backgroundColor: theme.background,
                    borderColor: theme.border,
                },
            ]}
        >
            <View style={styles.header}>
                <AppText
                    title
                    numberOfLines={1}
                    style={{ fontSize: 18, lineHeight: 22, flexShrink: 1 }}
                >
                    {title}
                </AppText>
                <Pressable
                    onPress={onClose}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel="Close"
                >
                    <Ionicons name="close" size={22} color={theme.iconColor} />
                </Pressable>
            </View>

            {searchPlaceholder && (
                <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder={searchPlaceholder}
                    placeholderTextColor={theme.iconColor}
                    autoCorrect={false}
                    autoCapitalize="none"
                    style={[
                        styles.search,
                        {
                            backgroundColor: theme.uiBackground,
                            color: theme.text,
                        },
                    ]}
                />
            )}

            {filteredOptions.length === 0 ? (
                <AppText style={styles.empty}>No matches</AppText>
            ) : (
                <FlatList
                    ref={listRef}
                    data={filteredOptions}
                    contentContainerStyle={styles.listContent}
                    keyExtractor={(option) => String(option.value)}
                    // Render every row up front (at most ~77) so the
                    // selected item's offset is measurable on open.
                    initialNumToRender={filteredOptions.length || 1}
                    onScrollToIndexFailed={(info) => {
                        // Selected item not measured yet: jump near it by
                        // average height, then centre precisely.
                        if (info.averageItemLength > 0) {
                            listRef.current?.scrollToOffset({
                                offset: info.averageItemLength * info.index,
                                animated: false,
                            });
                        }
                        setTimeout(scrollToSelected, 50);
                    }}
                    renderItem={({ item }) => {
                        const isSelected = item.value === selectedValue;
                        return (
                            <Pressable
                                onPress={() => handleSelect(item.value)}
                                accessibilityRole="button"
                                accessibilityState={{
                                    selected: isSelected,
                                }}
                                style={[
                                    styles.row,
                                    isSelected && {
                                        backgroundColor: theme.uiBackground,
                                    },
                                ]}
                            >
                                <View style={styles.rowText}>
                                    <View style={styles.labelRow}>
                                        <AppText
                                            style={[
                                                styles.rowLabel,
                                                isSelected &&
                                                    styles.rowLabelSelected,
                                            ]}
                                        >
                                            {item.label}
                                        </AppText>
                                        {item.badge}
                                    </View>
                                    {item.sublabel && (
                                        <AppText
                                            style={[
                                                styles.rowSublabel,
                                                { color: theme.iconColor },
                                            ]}
                                        >
                                            {item.sublabel}
                                        </AppText>
                                    )}
                                </View>
                                {isSelected && (
                                    <Ionicons
                                        name="checkmark"
                                        size={20}
                                        color={Colors.primary}
                                    />
                                )}
                            </Pressable>
                        );
                    }}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    dropdown: {
        position: "absolute",
        left: Spacing.ml,
        right: Spacing.ml,
        zIndex: 4,
        elevation: 8,
        borderWidth: 1,
        borderRadius: 16,
        paddingHorizontal: Spacing.md,
        paddingTop: Spacing.md,
        paddingBottom: Spacing.sm,
        shadowColor: "#000000",
        shadowOpacity: 0.25,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginHorizontal: Spacing.sm,
        marginBottom: Spacing.md,
    },
    search: {
        borderRadius: 10,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        fontSize: 15,
        marginHorizontal: Spacing.sm,
        marginBottom: Spacing.sm,
    },
    listContent: {
        paddingHorizontal: Spacing.sm,
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.sm,
        borderRadius: 8,
    },
    rowText: {
        flex: 1,
    },
    labelRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.sm,
    },
    rowLabel: {
        flexShrink: 1,
    },
    rowLabelSelected: {
        fontWeight: "700",
    },
    rowSublabel: {
        fontSize: 12,
        marginTop: 2,
    },
    empty: {
        paddingVertical: Spacing.md,
        textAlign: "center",
    },
});
