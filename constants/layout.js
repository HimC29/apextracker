// Shared layout fragments for the selector-driven tabs (Calendar, History,
// Standings): a full-height screen, a controls block floating above a dimmed
// backdrop, and the compact toolbar/toggle bars inside it. Layering matters:
// the opened SelectorDropdown (zIndex 4) sits above the controls (3), which
// sit above the backdrop (2), so the toolbar buttons stay tappable while a
// dropdown is open (pressing the same button toggles it closed).
import { Spacing } from "./Theme";

export const SelectorLayout = {
    screen: {
        flex: 1,
    },
    controls: {
        zIndex: 3,
        elevation: 3,
    },
    backdrop: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 2,
        elevation: 2,
        backgroundColor: "rgba(0, 0, 0, 0.35)",
    },
    // Compact bars leave more room for the results list.
    bar: {
        paddingVertical: Spacing.xs,
        borderBottomWidth: 1,
    },
    toolbarRow: {
        flexDirection: "row",
        gap: Spacing.sm,
        paddingHorizontal: Spacing.ml,
    },
    toggleBar: {
        paddingHorizontal: Spacing.ml,
        paddingVertical: Spacing.xs,
        borderBottomWidth: 1,
    },
};
