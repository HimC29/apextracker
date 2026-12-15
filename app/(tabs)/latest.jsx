// Latest tab: shows the full classification for the most recent race.
import { StyleSheet, View } from "react-native";
import { Spacing } from "../../constants/Theme";
import { useTheme } from "../../hooks/useTheme";
import { useLastRace } from "../../hooks/useLastRace";
import AppText from "../../components/AppText";
import Leaderboard from "../../components/Leaderboard";
import RetryButton from "../../components/RetryButton";
import RefreshScrollView from "../../components/RefreshScrollView";

const Latest = () => {
    const theme = useTheme();
    const { lastRace, loading, error, refetch } = useLastRace();

    return (
        <RefreshScrollView>
            {loading && <AppText>Loading latest results...</AppText>}
            {error && (
                <>
                    <AppText>Couldn’t load the latest results</AppText>
                    <RetryButton onPress={refetch} />
                </>
            )}

            {lastRace && (
                <>
                    <View style={styles.header}>
                        <AppText title style={styles.raceTitle}>
                            {lastRace.raceName}
                        </AppText>
                        <AppText
                            style={[
                                styles.subtitle,
                                { color: theme.iconColor },
                            ]}
                        >
                            Round {lastRace.round} · {lastRace.circuit} ·{" "}
                            {lastRace.date}
                        </AppText>
                    </View>

                    <Leaderboard
                        label="Classification"
                        items={lastRace.results.map((r) => ({
                            pos: r.pos,
                            driver: r.driver,
                            subtext: r.constructor,
                            positionsGained: r.positionsGained,
                            hasFastestLap: r.hasFastestLap,
                            retired: r.retired,
                            rightText: `+${r.points} pts`,
                            rightSubtext: r.time,
                        }))}
                    />
                </>
            )}
        </RefreshScrollView>
    );
};

export default Latest;

const styles = StyleSheet.create({
    header: {
        marginBottom: Spacing.md,
    },
    raceTitle: {
        fontSize: 22,
    },
    subtitle: {
        fontSize: 13,
        marginTop: 4,
    },
});
