// Generic leaderboard list rendered inside a Card, with optional subtext and right-aligned values.
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { Spacing } from '../constants/Theme';
import AppText from './AppText';
import Card from './Card';

const Leaderboard = ({ label, items = [] }) => {
    const theme = useTheme();

    return (
        <Card label={label}>
            {items.map((item, index) => (
                <View
                    key={item.pos}
                    style={[
                        styles.row,
                        // Separators belong between rows only, not after the last one.
                        index !== items.length - 1 && {
                            borderBottomWidth: 1,
                            borderBottomColor: theme.uiBackground,
                        },
                    ]}
                >
                    <AppText style={styles.pos}>{item.pos}</AppText>

                    <View style={styles.driverContainer}>
                        <AppText style={styles.driver}>{item.driver}</AppText>
                        {item.subtext && (
                            <AppText style={[styles.subtext, { color: theme.iconColor }]}>
                                {item.subtext}
                            </AppText>
                        )}
                    </View>

                    <View style={styles.rightContainer}>
                        {item.rightText && (
                            <AppText style={styles.rightText}>{item.rightText}</AppText>
                        )}
                        {item.rightSubtext && (
                            <AppText style={[styles.rightSubtext, { color: theme.iconColor }]}>
                                {item.rightSubtext}
                            </AppText>
                        )}
                    </View>
                </View>
            ))}
        </Card>
    );
};

export default Leaderboard;

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.sm,
    },
    pos: {
        width: 22,
        marginRight: Spacing.md,
        textAlign: 'center',
        fontWeight: '700',
        fontSize: 15,
    },
    driverContainer: {
        flex: 1,
        paddingRight: Spacing.sm,
    },
    driver: {
        fontSize: 15,
        fontWeight: '600',
    },
    subtext: {
        fontSize: 12,
        marginTop: 2,
    },
    rightContainer: {
        alignItems: 'flex-end',
    },
    rightText: {
        fontSize: 13,
        fontWeight: '700',
    },
    rightSubtext: {
        fontSize: 11,
        marginTop: 2,
    },
});
