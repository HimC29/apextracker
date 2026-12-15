// Bottom-sheet style selector for long option lists (years, races),
// with search filtering and the current selection always visible.
import { useMemo, useRef, useState } from "react";
import {
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    TextInput,
    View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { Colors, Spacing } from "../constants/Theme";
import { useTheme } from "../hooks/useTheme";
import AppText from "./AppText";

export default function SelectorModal({
    visible,
    onClose,
    title,
    options,
    selectedValue,
    onSelect,
    searchPlaceholder,
}) {
    const theme = useTheme();
    const [query, setQuery] = useState("");

    // Clear the search on close/select so each opening starts from the
    // full list with the current selection visible.
    const handleClose = () => {
        setQuery("");
        onClose();
    };
    const handleSelect = (value) => {
        setQuery("");
        onSelect(value);
    };

    const listRef = useRef(null);

    // On open, position the list so the selected option is centred in the
    // viewport. The first/last options cannot be centred (there is nothing
    // beyond them), so they naturally clamp to the top/bottom instead.
    const scrollToSelected = () => {
        const index = options.findIndex(
            (option) => option.value === selectedValue,
        );
        if (index < 0 || !listRef.current) return;
        listRef.current.scrollToIndex({
            index,
            viewPosition: 0.5,
            animated: false,
        });
    };

    const filteredOptions = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return options;
        return options.filter((option) =>
            `${option.label} ${option.sublabel ?? ""} ${option.search ?? ""}`
                .toLowerCase()
                .includes(q),
        );
    }, [options, query]);

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={handleClose}
            onShow={scrollToSelected}
        >
            <View style={styles.overlay}>
                <Pressable
                    style={styles.backdrop}
                    onPress={handleClose}
                    accessibilityLabel="Dismiss"
                />
                <View
                    style={[
                        styles.panel,
                        { backgroundColor: theme.background },
                    ]}
                >
                    <View style={styles.header}>
                        <AppText title style={{ fontSize: 18 }}>
                            {title}
                        </AppText>
                        <Pressable
                            onPress={handleClose}
                            hitSlop={10}
                            accessibilityRole="button"
                            accessibilityLabel="Close"
                        >
                            <Ionicons
                                name="close"
                                size={22}
                                color={theme.iconColor}
                            />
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
                            keyExtractor={(option) => String(option.value)}
                            // Render every row up front (at most ~77) so the
                            // selected item's offset is measurable on open.
                            initialNumToRender={filteredOptions.length || 1}
                            onScrollToIndexFailed={(info) => {
                                // Selected item not measured yet: jump near it
                                // by average height, then centre precisely.
                                if (info.averageItemLength > 0) {
                                    listRef.current?.scrollToOffset({
                                        offset:
                                            info.averageItemLength * info.index,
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
                                                backgroundColor:
                                                    theme.uiBackground,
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
                                                        {
                                                            color: theme.iconColor,
                                                        },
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
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: "flex-end",
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
    },
    panel: {
        maxHeight: "80%",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingHorizontal: Spacing.ml,
        paddingTop: Spacing.md,
        paddingBottom: Spacing.lg,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: Spacing.md,
    },
    search: {
        borderRadius: 10,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        fontSize: 15,
        marginBottom: Spacing.sm,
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
