import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { colors } from '@/components/theme';

export function StatusView({ loading, error, onRetry }: { loading?: boolean; error?: boolean; onRetry?: () => void }) {
  return <View style={styles.wrap}>{loading ? <ActivityIndicator size="large" color={colors.teal} /> : <Text style={styles.icon}>{error ? '⌁' : '✦'}</Text>}<Text style={styles.title}>{loading ? 'Loading sessions…' : error ? 'Could not load sessions' : 'Nothing here yet'}</Text><Text style={styles.copy}>{loading ? 'A moment while we get things ready.' : error ? 'Check your connection, then try again.' : 'Your tutoring activity will show up here.'}</Text>{error && onRetry ? <PrimaryButton title="Retry" onPress={onRetry} style={styles.button} /> : null}</View>;
}
const styles = StyleSheet.create({ wrap: { alignItems: 'center', justifyContent: 'center', padding: 28, gap: 10 }, icon: { fontSize: 28, color: colors.teal }, title: { color: colors.ink, fontSize: 17, fontWeight: '800' }, copy: { color: colors.muted, textAlign: 'center', lineHeight: 20 }, button: { minWidth: 130, marginTop: 8 } });
