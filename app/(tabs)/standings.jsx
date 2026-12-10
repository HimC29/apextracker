import { useState } from 'react';
import { StyleSheet, ScrollView, View, Pressable } from 'react-native';
import { Spacing, Colors } from '../../constants/Theme';
import { useTheme } from '../../hooks/useTheme';
import { useDriverStandings } from '../../hooks/useDriverStandings';
import { useConstructorStandings } from '../../hooks/useConstructorStandings';
import AppText from '../../components/AppText';
import Leaderboard from '../../components/Leaderboard';

const Standings = () => {
    const theme = useTheme();
    const [tab, setTab] = useState('drivers');

    const { standings: driverStandings, loading: driverLoading, error: driverError } = useDriverStandings();
    const { standings: constructorStandings, loading: constructorLoading, error: constructorError } = useConstructorStandings();

    const loading = tab === 'drivers' ? driverLoading : constructorLoading;
    const error = tab === 'drivers' ? driverError : constructorError;

    const items =
        tab === 'drivers'
            ? driverStandings.map((d) => ({
                  pos: d.pos,
                  driver: d.driver,
                  subtext: d.constructor,
                  rightText: `${d.pts} pts`,
              }))
            : constructorStandings.map((c) => ({
                  pos: c.pos,
                  driver: c.team,
                  subtext: `${c.wins} wins`,
                  rightText: `${c.pts} pts`,
              }));

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={[styles.toggleContainer, { backgroundColor: theme.uiBackground }]}>
                <Pressable
                    onPress={() => setTab('drivers')}
                    style={[
                        styles.toggleButton,
                        tab === 'drivers' && { backgroundColor: Colors.primary },
                    ]}
                >
                    <AppText
                        style={[
                            styles.toggleText,
                            { color: tab === 'drivers' ? '#FFFFFF' : theme.text },
                        ]}
                    >
                        Drivers
                    </AppText>
                </Pressable>

                <Pressable
                    onPress={() => setTab('constructors')}
                    style={[
                        styles.toggleButton,
                        tab === 'constructors' && { backgroundColor: Colors.primary },
                    ]}
                >
                    <AppText
                        style={[
                            styles.toggleText,
                            { color: tab === 'constructors' ? '#FFFFFF' : theme.text },
                        ]}
                    >
                        Constructors
                    </AppText>
                </Pressable>
            </View>

            {loading && <AppText>Loading standings...</AppText>}
            {error && <AppText>Couldn't load standings</AppText>}

            {!loading && !error && items.length > 0 && (
                <Leaderboard
                    label={tab === 'drivers' ? 'Driver Standings' : 'Constructor Standings'}
                    items={items}
                />
            )}
        </ScrollView>
    );
};

export default Standings;

const styles = StyleSheet.create({
    container: {
        padding: Spacing.ml,
    },
    toggleContainer: {
        flexDirection: 'row',
        borderRadius: 10,
        padding: 4,
        marginBottom: Spacing.md,
    },
    toggleButton: {
        flex: 1,
        paddingVertical: Spacing.sm,
        borderRadius: 8,
        alignItems: 'center',
    },
    toggleText: {
        fontWeight: '700',
        fontSize: 14,
    },
});
