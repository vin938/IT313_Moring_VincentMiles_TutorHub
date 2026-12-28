import { useEffect, useState } from 'react';
import { Link, router } from 'expo-router';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { colors } from '@/components/theme';
import { useAuth } from '@/context/AuthContext';

export default function LoginScreen() {
  const { signIn, continueAsGuest, session, isGuest, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!loading && (session || isGuest)) router.replace('/(tabs)'); }, [loading, session, isGuest]);
  async function submit() {
    setError('');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setError('Enter a valid email address.'); return; }
    if (password.length < 6) { setError('Your password must be at least 6 characters.'); return; }
    setBusy(true);
    try { await signIn(email.trim(), password); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Sign in failed.'); } finally { setBusy(false); }
  }
  if (loading || session || isGuest) return <View style={styles.loading}><ActivityIndicator size="large" color={colors.teal} /><Text style={styles.loadingText}>Getting your study space ready…</Text></View>;
  return <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
    <View style={styles.brand}><View style={styles.logo}><Text style={styles.logoText}>T</Text></View><Text style={styles.wordmark}>TutorHub</Text><Text style={styles.campus}>VILLANUEVA CAMPUS</Text></View>
    <View style={styles.panel}><Text style={styles.heading}>Learn together.</Text><Text style={styles.subheading}>Find a peer tutor and make progress, one session at a time.</Text>
      <FormField label="Email" value={email} onChangeText={setEmail} placeholder="you@school.edu" autoCapitalize="none" keyboardType="email-address" />
      <FormField label="Password" value={password} onChangeText={setPassword} placeholder="At least 6 characters" secureTextEntry />
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      <PrimaryButton title="Sign in" onPress={submit} busy={busy} style={styles.action} />
      <Text style={styles.or}>New to TutorHub?</Text><Link href="/register" style={styles.link}>Create an account</Link>
      <PrimaryButton title="Explore demo sessions" variant="secondary" onPress={continueAsGuest} style={styles.demo} />
    </View>
    <Text style={styles.footer}>A little help can take you a long way.</Text>
  </ScrollView></KeyboardAvoidingView>;
}
const styles = StyleSheet.create({ flex: { flex: 1 }, loading: { flex: 1, backgroundColor: colors.canvas, justifyContent: 'center', alignItems: 'center', gap: 12 }, loadingText: { color: colors.muted, fontSize: 13 }, page: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 26, backgroundColor: colors.canvas }, brand: { alignItems: 'center', marginBottom: 26 }, logo: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.teal }, logoText: { color: colors.white, fontWeight: '900', fontSize: 30 }, wordmark: { color: colors.navy, fontWeight: '900', fontSize: 27, marginTop: 10 }, campus: { fontSize: 10, letterSpacing: 2.2, fontWeight: '800', color: colors.teal, marginTop: 5 }, panel: { padding: 20, borderRadius: 22, backgroundColor: colors.white, borderWidth: 1, borderColor: '#E7EEF2' }, heading: { color: colors.ink, fontWeight: '900', fontSize: 24 }, subheading: { color: colors.muted, lineHeight: 20, marginTop: 7, marginBottom: 22 }, action: { marginTop: 4 }, or: { textAlign: 'center', color: colors.muted, fontSize: 12, marginTop: 19 }, link: { textAlign: 'center', color: colors.teal, fontWeight: '800', marginTop: 7 }, demo: { marginTop: 20 }, error: { color: colors.danger, marginBottom: 12, fontSize: 13 }, footer: { color: colors.muted, textAlign: 'center', fontSize: 12, marginTop: 20 } });
