import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { Colors } from '../constants/Theme';

const Card = ({ label, children, style }) => {
    const theme = useTheme();
    const styles = createStyles(theme);

    return (
        <View style={[styles.card, style]}>
            {label && <Text style={styles.label}>{label}</Text>}
            {children}
        </View>
    );
};

export default Card;

const createStyles = (theme) => StyleSheet.create({
    card: {
        backgroundColor: theme.uiBackground,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: theme.border,
    },
    label: {
        color: Colors.primary,
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 1,
        textTransform: 'uppercase',
        marginBottom: 8,
    }
});
