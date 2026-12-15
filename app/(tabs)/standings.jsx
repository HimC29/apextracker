// Standings tab: switches between driver and constructor championship standings.
import { useState, useRef } from "react";
import { StyleSheet, View } from "react-native";
import { Spacing } from "../../constants/Theme";
import { useTheme } from "../../hooks/useTheme";
import { useDriverStandings } from "../../hooks/useDriverStandings";
import { useConstructorStandings } from "../../hooks/useConstructorStandings";
import AppText from "../../components/AppText";
import Leaderboard from "../../components/Leaderboard";
import RetryButton from "../../components/RetryButton";
import RefreshScrollView from "../../components/RefreshScrollView";
import SegmentedToggle from "../../components/SegmentedToggle";

const Standings = () => {
    const theme = useTheme();
    const [tab, setTab] = useState("drivers");
    const scrollRef = useRef(null);

    const {
        standings: driverStandings,
        loading: driverLoading,
        error: driverError,
        refetch: driverRefetch,
    } = useDriverStandings();
    const {
        standings: constructorStandings,
        loading: constructorLoading,
        error: constructorError,
        refetch: constructorRefetch,
    } = useConstructorStandings();

    const handleTabChange = (newTab) => {
        setTab(newTab);
        // Start the newly selected list at the top instead of keeping the old scroll offset.
        scrollRef.current?.scrollTo({ y: 0, animated: false });
    };

    const loading = tab === "drivers" ? driverLoading : constructorLoading;
    const error = tab === "drivers" ? driverError : constructorError;

    // Points can be fractional in half-points eras, so round away
    // floating-point noise when formatting the gap to the leader.
    const formatGap = (gap) => String(Math.round(gap * 10) / 10);
    const gapToLeader = (list, pts) => {
        const leaderPts = Number(list[0]?.pts);
        const ownPts = Number(pts);
        if (!Number.isFinite(leaderPts) || !Number.isFinite(ownPts))
            return undefined;
        const gap = leaderPts - ownPts;
        if (gap === 0) return "Leader";
        return gap > 0 ? `-${formatGap(gap)} pts` : undefined;
    };

    const items =
        tab === "drivers"
            ? driverStandings.map((d) => ({
                  pos: d.pos,
                  driver: d.driver,
                  subtext: [
                      d.constructor,
                      d.wins != null
                          ? `${d.wins} win${d.wins === "1" ? "" : "s"}`
                          : null,
                  ]
                      .filter(Boolean)
                      .join(" · "),
                  rightText: `${d.pts} pts`,
                  rightSubtext: gapToLeader(driverStandings, d.pts),
              }))
            : constructorStandings.map((c) => ({
                  pos: c.pos,
                  driver: c.team,
                  subtext: `${c.wins} wins`,
                  rightText: `${c.pts} pts`,
                  rightSubtext: gapToLeader(constructorStandings, c.pts),
              }));

    return (
        <View style={[styles.screen, { backgroundColor: theme.background }]}>
            <View
                style={[styles.toggleBar, { borderBottomColor: theme.border }]}
            >
                <SegmentedToggle
                    value={tab}
                    onChange={handleTabChange}
                    style={{ marginBottom: 0 }}
                    options={[
                        { label: "Drivers", value: "drivers" },
                        { label: "Constructors", value: "constructors" },
                    ]}
                />
            </View>

            <RefreshScrollView scrollRef={scrollRef}>
                {loading && <AppText>Loading standings...</AppText>}
                {error && (
                    <>
                        <AppText>Couldn’t load standings</AppText>
                        <RetryButton
                            onPress={
                                tab === "drivers"
                                    ? driverRefetch
                                    : constructorRefetch
                            }
                        />
                    </>
                )}

                {!loading && !error && items.length > 0 && (
                    <Leaderboard
                        label={
                            tab === "drivers"
                                ? "Driver Standings"
                                : "Constructor Standings"
                        }
                        items={items}
                    />
                )}
            </RefreshScrollView>
        </View>
    );
};

export default Standings;

const styles = StyleSheet.create({
    screen: {
        flex: 1,
    },
    toggleBar: {
        paddingHorizontal: Spacing.ml,
        paddingVertical: Spacing.md,
        borderBottomWidth: 1,
    },
});
