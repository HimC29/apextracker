import { useState } from 'react';
import { StyleSheet, ScrollView, View, Pressable } from 'react-native';
import { Spacing, Colors } from '../../constants/Theme';
import { useTheme } from '../../hooks/useTheme';
import { useDriverStandings } from '../../hooks/useDriverStandings';
import { useConstructorStandings } from '../../hooks/useConstructorStandings';
import AppText from '../../components/AppText';
import Leaderboard from '../../components/Leaderboard';
import SegmentedToggle from '../../components/SegmentedToggle';
import RefreshScrollView from '../../components/RefreshScrollView';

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
        <RefreshScrollView>
            <SegmentedToggle
                value={tab}
                onChange={setTab}
                options={[
                    { label: "Drivers", value: "drivers" },
                    { label: "Constructors", value: "constructors" },
                ]}
            />

            {loading && <AppText>Loading standings...</AppText>}
            {error && <AppText>Couldn't load standings</AppText>}

            {!loading && !error && items.length > 0 && (
                <Leaderboard
                    label={tab === 'drivers' ? 'Driver Standings' : 'Constructor Standings'}
                    items={items}
                />
            )}
        </RefreshScrollView>
    );
};

export default Standings;

const styles = StyleSheet.create({
    container: {
        padding: Spacing.ml,
    },
});
