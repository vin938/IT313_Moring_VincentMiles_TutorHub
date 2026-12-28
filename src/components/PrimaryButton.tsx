import { Pressable, StyleSheet, Text, ActivityIndicator, type PressableProps } from 'react-native';
import { colors } from '@/components/theme';

type Props = PressableProps & { title: string; busy?: boolean; variant?: 'primary' | 'secondary' };
export function PrimaryButton({ title, busy, variant = 'primary', disabled, style, ...props }: Props) {
  return <Pressable accessibilityRole="button" disabled={disabled || busy} style={({ pressed, hovered }) => [styles.button, variant === 'secondary' && styles.secondary, (pressed || disabled || busy) && styles.dim, typeof style === 'function' ? style({ pressed, hovered }) : style]} {...props}>
    {busy ? <ActivityIndicator color={variant === 'primary' ? colors.white : colors.navy} /> : <Text style={[styles.label, variant === 'secondary' && styles.secondaryLabel]}>{title}</Text>}
  </Pressable>;
}
const styles = StyleSheet.create({ button: { minHeight: 50, borderRadius: 14, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 }, secondary: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border }, dim: { opacity: 0.66 }, label: { color: colors.white, fontWeight: '700', fontSize: 15 }, secondaryLabel: { color: colors.navy } });

