import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { colors } from '@/components/theme';

type Props = TextInputProps & { label: string; error?: string };
export function FormField({ label, error, style, ...props }: Props) {
  return <View style={styles.wrap}><Text style={styles.label}>{label}</Text><TextInput placeholderTextColor="#829AB1" style={[styles.input, error && styles.invalid, style]} {...props} />{error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}</View>;
}
const styles = StyleSheet.create({ wrap: { gap: 7, marginBottom: 14 }, label: { color: colors.ink, fontSize: 13, fontWeight: '700' }, input: { minHeight: 50, borderWidth: 1, borderColor: colors.border, borderRadius: 12, backgroundColor: colors.white, paddingHorizontal: 14, color: colors.ink, fontSize: 15 }, invalid: { borderColor: colors.danger }, error: { color: colors.danger, fontSize: 12 } });
