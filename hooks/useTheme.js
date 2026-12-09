import { useColorScheme } from 'react-native';
import { Colors } from '../constants/Theme';

export function useTheme() {
  const colorScheme = useColorScheme();
  return Colors[colorScheme] ?? Colors.light;
}
