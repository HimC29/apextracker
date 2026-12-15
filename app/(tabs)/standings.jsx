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

    const isDriverStandings = tab === "drivers";
    const loading = isDriverStandings ? driverLoading : constructorLoading;
    const error = isDriverStandings ? driverError : constructorError;
    const activeRefetch = isDriverStandings
        ? driverRefetch
        : constructorRefetch;
    const activeLabel = isDriverStandings
        ? "Driver Standings"
        : "Constructor Standings";

    const items = isDriverStandings
        ? driverStandings.map((driver) => ({
              pos: driver.pos,
              driver: driver.driver,
              subtext: [
                  driver.constructor,
                  driver.wins != null
                      ? `${driver.wins} win${driver.wins === "1" ? "" : "s"}`
                      : null,
              ]
                  .filter(Boolean)
                  .join(" · "),
              rightText: `${driver.pts} pts`,
              rightSubtext: gapToLeader(driverStandings, driver.pts),
          }))
        : constructorStandings.map((constructor) => ({
              pos: constructor.pos,
              driver: constructor.team,
              subtext: `${constructor.wins} wins`,
              rightText: `${constructor.pts} pts`,
              rightSubtext: gapToLeader(constructorStandings, constructor.pts),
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
                        <RetryButton onPress={activeRefetch} />
                    </>
                )}

                {!loading && !error && items.length > 0 && (
                    <Leaderboard label={activeLabel} items={items} />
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
