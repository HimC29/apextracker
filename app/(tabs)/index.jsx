import { StyleSheet, View, Image, Pressable, Linking, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../../hooks/useTheme';
import { Spacing, Colors } from '../../constants/Theme';
import AppText from '../../components/AppText';
import Card from '../../components/Card';
import LeaderboardCard from '../../components/LeaderboardCard';

import { useNextRace } from '../../hooks/useNextRace';
import { useLastRace } from '../../hooks/useLastRace';
import { useDriverStandings } from '../../hooks/useDriverStandings';


const Index = () => {
    const theme = useTheme();
    const { width } = useWindowDimensions();
    const isTablet = width >= 768;

    const { nextRace, loading: nextLoading, error: nextError } = useNextRace();
    const { lastRace, loading: lastLoading, error: lastError } = useLastRace();
    const { standings, loading: standingsLoading, error: standingsError } = useDriverStandings();

    return (
        <SafeAreaView
            style={{ flex: 1, backgroundColor: theme.background }}
            edges={["top"]}>

            <View style={[styles.header, { backgroundColor: Colors.dark.uiBackground }]}>
                <Image source={require("../../assets/logo.png")} style={styles.logo} />
                <View style={styles.textContainer}>
                    <AppText title style={{ color: Colors.dark.title }}>ApexTracker</AppText>
                    <AppText style={[styles.slogan, { color: Colors.dark.text }]}>Your F1 data hub</AppText>
                </View>
            </View>

            <Card label="Next Race" style={[styles.card, { marginTop: 20 }]}>
                {nextLoading && <AppText>Loading...</AppText>}
                {nextError && <AppText>Couldn't load the next race</AppText>}
                {!nextLoading && !nextError && !nextRace && (
                    <AppText>The season has finished, see you next year!</AppText>
                )}
                {nextRace && (
                    <>
                        <AppText title style={{ fontSize: 14 }}>{nextRace.raceName}</AppText>
                        <AppText>Round {nextRace.round} - {nextRace.date}</AppText>
                    </>
                )}
            </Card>

            <View style={isTablet ? styles.row : undefined}>
                <LeaderboardCard
                    label="Last Race"
                    items={lastRace?.results}
                    loading={lastLoading}
                    error={lastError}
                    errorMessage="Couldn't load the last race"
                    theme={theme}
                    style={[styles.card, isTablet && styles.rowCard]}
                />

                <LeaderboardCard
                    label="Championship"
                    items={standings.map((d) => ({ ...d, rightText: `${d.pts} pts` }))}
                    loading={standingsLoading}
                    error={standingsError}
                    errorMessage="Couldn't load standings"
                    theme={theme}
                    style={[styles.card, isTablet && styles.rowCard]}
                />
            </View>

            <View style={styles.footer}>
                <View style={styles.footerRow}>
                    <Pressable onPress={() => Linking.openURL("https://github.com/HimC29")}>
                        <AppText style={[styles.footerText, {
                                color: theme.link,
                                textDecorationLine: "underline",
                            }]}>
                            @HimC29
                        </AppText>
                    </Pressable>
                    <AppText style={[styles.footerText, { color: theme.iconColor }]}>
                        {" "}· MIT License
                    </AppText>
                </View>
                <AppText style={[styles.footerText, { color: theme.iconColor }]}>
                    Not affiliated with F1 or FIA
                </AppText>
            </View>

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
        marginHorizontal: 20,
    },
    row: {
        flexDirection: "row",
        marginHorizontal: 20,
        gap: 15,
        alignItems: "flex-start",
    },
    rowCard: {
        flex: 1,
        marginHorizontal: 0,
    },
    pos: {
        width: 24,
        fontWeight: "700",
    },
    driver: {
        fontSize: 16,
        flex: 1,
    },
    pts: {
        fontWeight: "700",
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