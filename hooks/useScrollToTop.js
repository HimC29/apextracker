// ScrollView ref plus the instant scroll-to-top used whenever the
// selection changes on the selector-driven tabs.
import { useCallback, useRef } from "react";

export function useScrollToTop() {
    const scrollRef = useRef(null);
    const scrollToTop = useCallback(() => {
        scrollRef.current?.scrollTo({ y: 0, animated: false });
    }, []);

    return { scrollRef, scrollToTop };
}
