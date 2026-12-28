import { useState } from 'react';
import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { colors } from '@/components/theme';
import { useAuth } from '@/context/AuthContext';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit() {
    setError('');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email address.');
    if (password.length < 6) return setError('Use at least 6 characters for your password.');
    if (password !== confirm) return setError('The passwords do not match.');
    setBusy(true);
    try { await register(email.trim(), password); router.replace('/(tabs)'); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Registration failed.'); } finally { setBusy(false); }
  }
  return <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
    <Text style={styles.title}>Create your account</Text><Text style={styles.copy}>Use your school email to start finding support.</Text>
    <FormField label="Email" value={email} onChangeText={setEmail} placeholder="you@school.edu" autoCapitalize="none" keyboardType="email-address" />
    <FormField label="Password" value={password} onChangeText={setPassword} placeholder="At least 6 characters" secureTextEntry />
    <FormField label="Confirm password" value={confirm} onChangeText={setConfirm} placeholder="Type it again" secureTextEntry />
    {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
    <PrimaryButton title="Create account" onPress={submit} busy={busy} style={styles.action} />
  </ScrollView></KeyboardAvoidingView>;
}
const styles = StyleSheet.create({ flex: { flex: 1 }, page: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.canvas }, title: { color: colors.navy, fontWeight: '900', fontSize: 26, marginBottom: 7 }, copy: { color: colors.muted, marginBottom: 25, lineHeight: 20 }, error: { color: colors.danger, marginBottom: 12 }, action: { marginTop: 4 } });
