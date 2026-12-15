// Home tab: shows the next race, previews of the last race and standings, and app credits.
import {
    StyleSheet,
    View,
    Image,
    Pressable,
    Linking,
    useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Constants from "expo-constants";

import { useTheme } from "../../hooks/useTheme";
import { Spacing, Colors } from "../../constants/Theme";
import AppText from "../../components/AppText";
import Card from "../../components/Card";
import LeaderboardCard from "../../components/LeaderboardCard";
import RetryButton from "../../components/RetryButton";

import { useNextRace } from "../../hooks/useNextRace";
import { useLastRace } from "../../hooks/useLastRace";
import { useDriverStandings } from "../../hooks/useDriverStandings";
import RefreshScrollView from "../../components/RefreshScrollView";

const Index = () => {
    const theme = useTheme();
    const { width } = useWindowDimensions();
    // Switch to a two-column layout on tablet-sized screens.
    const isTablet = width >= 768;
    const router = useRouter();
    const appVersion = Constants.expoConfig?.version;

    const {
        nextRace,
        loading: nextLoading,
        error: nextError,
        refetch: nextRefetch,
    } = useNextRace();
    const {
        lastRace,
        loading: lastLoading,
        error: lastError,
        refetch: lastRefetch,
    } = useLastRace();
    const {
        standings,
        loading: standingsLoading,
        error: standingsError,
        refetch: standingsRefetch,
    } = useDriverStandings();

    return (
        <SafeAreaView
            style={{ flex: 1, backgroundColor: theme.background }}
            edges={["top"]}
        >
            {/* Header stays dark in both themes for brand consistency. */}
            <View
                style={[
                    styles.header,
                    { backgroundColor: Colors.dark.uiBackground },
                ]}
            >
                <Image
                    source={require("../../assets/logo.png")}
                    style={styles.logo}
                />
                <View style={styles.textContainer}>
                    <AppText title style={{ color: Colors.dark.title }}>
                        ApexTracker
                    </AppText>
                    <AppText
                        style={[styles.slogan, { color: Colors.dark.text }]}
                    >
                        Your F1 data hub
                    </AppText>
                </View>
            </View>

            <RefreshScrollView>
                <Card
                    label="Next Race"
                    onPress={() => router.push("/calendar")}
                    style={styles.card}
                >
                    {nextLoading && <AppText>Loading...</AppText>}
                    {nextError && (
                        <>
                            <AppText>Couldn’t load the next race</AppText>
                            <RetryButton onPress={nextRefetch} />
                        </>
                    )}
                    {!nextLoading && !nextError && !nextRace && (
                        <AppText>
                            Off season - Next calendar coming soon!
                        </AppText>
                    )}
                    {nextRace && (
                        <>
                            {/* Title variant defaults to 24px; shrink it to fit this compact card. */}
                            <AppText title style={{ fontSize: 14 }}>
                                {nextRace.raceName}
                            </AppText>
                            <AppText>
                                Round {nextRace.round} - {nextRace.date}
                            </AppText>
                        </>
                    )}
                </Card>

                <View style={isTablet ? styles.row : undefined}>
                    <LeaderboardCard
                        label="Last Race"
                        items={lastRace?.results.map((r) => ({
                            ...r,
                            rightText: r.time,
                        }))}
                        loading={lastLoading}
                        error={lastError}
                        errorMessage="Couldn’t load the last race"
                        onRetry={lastRefetch}
                        theme={theme}
                        style={[styles.card, isTablet && styles.rowCard]}
                        onPress={() => router.push("/latest")}
                    />

                    <LeaderboardCard
                        label="Championship"
                        items={standings.map((d) => ({
                            ...d,
                            rightText: `${d.pts} pts`,
                        }))}
                        loading={standingsLoading}
                        error={standingsError}
                        errorMessage="Couldn’t load standings"
                        onRetry={standingsRefetch}
                        theme={theme}
                        style={[styles.card, isTablet && styles.rowCard]}
                        onPress={() => router.push("/standings")}
                    />
                </View>

                <View style={styles.footer}>
                    <View style={styles.footerRow}>
                        <Pressable
                            onPress={() =>
                                Linking.openURL("https://github.com/HimC29")
                            }
                        >
                            <AppText
                                style={[
                                    styles.footerText,
                                    {
                                        color: theme.link,
                                        textDecorationLine: "underline",
                                    },
                                ]}
                            >
                                @HimC29
                            </AppText>
                        </Pressable>
                        <AppText
                            style={[
                                styles.footerText,
                                { color: theme.iconColor },
                            ]}
                        >
                            {" "}
                            · MIT License
                        </AppText>
                    </View>
                    <AppText
                        style={[styles.footerText, { color: theme.iconColor }]}
                    >
                        Not affiliated with F1 or FIA
                    </AppText>
                    {appVersion && (
                        <AppText
                            style={[
                                styles.footerText,
                                { color: theme.iconColor },
                            ]}
                        >
                            v{appVersion}
                        </AppText>
                    )}
                </View>
            </RefreshScrollView>
        </SafeAreaView>
    );
};

export default Index;

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        alignItems: "center",
        padding: Spacing.md,
    },
    textContainer: {
        marginLeft: Spacing.md,
    },
    logo: { width: 64, height: 64 },
    slogan: { fontSize: 14 },
    card: {
        marginBottom: 15,
    },
    row: {
        flexDirection: "row",
        gap: 15,
        alignItems: "flex-start",
    },
    rowCard: {
        flex: 1,
    },
    footerRow: {
        flexDirection: "row",
    },
    footer: {
        marginTop: "auto",
        alignItems: "center",
        paddingVertical: Spacing.sm,
        opacity: 0.6,
    },
    footerText: {
        fontSize: 11,
    },
});
