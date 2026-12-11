import { useState, useCallback } from 'react';
import { StyleSheet, ScrollView, View, Pressable } from 'react-native';
import { Spacing, Colors } from '../../constants/Theme';
import { useTheme } from '../../hooks/useTheme';
import { useCalendar } from '../../hooks/useCalendar';
import AppText from '../../components/AppText';
import Card from '../../components/Card';
import RefreshScrollView from '../../components/RefreshScrollView';

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR - 1949 }, (_, i) => String(CURRENT_YEAR - i));

const Calendar = () => {
    const theme = useTheme();
    const [selectedYear, setSelectedYear] = useState(String(CURRENT_YEAR));
    const [refreshing, setRefreshing] = useState(false);

    const { races, loading, error, refetch } = useCalendar(selectedYear);

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        await refetch();
        setRefreshing(false);
    }, [refetch]);

    const today = new Date().toISOString().split('T')[0];

    return (
        <View style={[styles.screen, { backgroundColor: theme.background }]}>
            <View style={[styles.yearBar, { borderBottomColor: theme.border }]}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.yearRow}
                >
                    {YEARS.map((year) => {
                        const isActive = year === selectedYear;
                        return (
                            <Pressable
                                key={year}
                                onPress={() => setSelectedYear(year)}
                                style={[
                                    styles.yearPill,
                                    {
                                        backgroundColor: isActive
                                            ? Colors.primary
                                            : theme.uiBackground,
                                    },
                                ]}
                            >
                                <AppText
                                    style={[
                                        styles.yearText,
                                        { color: isActive ? '#FFFFFF' : theme.text },
                                    ]}
                                >
                                    {year}
                                </AppText>
                            </Pressable>
                        );
                    })}
                </ScrollView>
            </View>

            <RefreshScrollView refreshing={refreshing} onRefresh={handleRefresh}>
                {loading && <AppText>Loading {selectedYear} calendar...</AppText>}
                {error && <AppText>Couldn't load the {selectedYear} calendar</AppText>}

                {!loading && !error && races.length === 0 && (
                    <AppText>No races found for {selectedYear}.</AppText>
                )}

                {!loading &&
                    !error &&
                    races.map((race) => {
                        const isPast = race.date < today;
                        return (
                            <Card key={race.round} style={styles.card}>
                                <View style={styles.cardHeader}>
                                    <AppText style={styles.roundLabel}>
                                        ROUND {race.round}
                                    </AppText>
                                    <View
                                        style={[
                                            styles.badge,
                                            {
                                                backgroundColor: isPast
                                                    ? theme.background
                                                    : Colors.primary,
                                            },
                                        ]}
                                    >
                                        <AppText
                                            style={[
                                                styles.badgeText,
                                                {
                                                    color: isPast
                                                        ? theme.iconColor
                                                        : '#FFFFFF',
                                                },
                                            ]}
                                        >
                                            {isPast ? 'Completed' : 'Upcoming'}
                                        </AppText>
                                    </View>
                                </View>

                                <AppText title style={styles.raceName}>
                                    {race.raceName}
                                </AppText>
                                <AppText style={[styles.circuit, { color: theme.iconColor }]}>
                                    {race.circuit} · {race.locality}, {race.country}
                                </AppText>
                                <AppText style={styles.date}>{race.date}</AppText>
                            </Card>
                        );
                    })}
            </RefreshScrollView>
        </View>
    );
};

export default Calendar;

const styles = StyleSheet.create({
    screen: {
        flex: 1,
    },
    yearBar: {
        paddingVertical: Spacing.md,
        borderBottomWidth: 1,
    },
    yearRow: {
        gap: Spacing.sm,
        paddingHorizontal: Spacing.ml,
        alignItems: 'center',
    },
    yearPill: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: 20,
    },
    yearText: {
        fontWeight: '700',
        fontSize: 13,
    },
    card: {
        marginBottom: 15,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    roundLabel: {
        color: Colors.primary,
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 1,
    },
    raceName: {
        fontSize: 16,
    },
    badge: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: 3,
        borderRadius: 6,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: '700',
    },
    circuit: {
        fontSize: 13,
        marginTop: 4,
    },
    date: {
        fontSize: 13,
        fontWeight: '600',
        marginTop: 6,
    },
});
