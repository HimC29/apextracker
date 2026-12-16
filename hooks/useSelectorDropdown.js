// State machine for the anchored selector dropdowns on the Calendar,
// History, and Standings tabs: which dropdown is open (null or its name),
// the measured controls height that anchors the panel below the toolbar,
// and Android-back dismissal of the open dropdown.
// `initialControlsHeight` is only the pre-measure estimate each screen used
// before its first onLayout; the measured height replaces it on mount.
import { useState, useEffect, useCallback } from "react";
import { BackHandler } from "react-native";
import { Spacing } from "../constants/Theme";

export function useSelectorDropdown(initialControlsHeight) {
    const [selector, setSelector] = useState(null);
    const [controlsHeight, setControlsHeight] = useState(initialControlsHeight);

    // Android back button closes the open dropdown instead of leaving the tab.
    useEffect(() => {
        if (!selector) return;
        const subscription = BackHandler.addEventListener(
            "hardwareBackPress",
            () => {
                setSelector(null);
                return true;
            },
        );
        return () => subscription.remove();
    }, [selector]);

    // Pressing the open dropdown's button closes it; pressing the other
    // button switches straight to that dropdown.
    const toggleSelector = useCallback((name) => {
        setSelector((current) => (current === name ? null : name));
    }, []);

    const closeSelector = useCallback(() => setSelector(null), []);

    const onControlsLayout = useCallback((event) => {
        setControlsHeight(event.nativeEvent.layout.height);
    }, []);

    return {
        selector,
        toggleSelector,
        closeSelector,
        dropdownTop: controlsHeight + Spacing.md,
        onControlsLayout,
    };
}
