import { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusView } from '@/components/StatusView';
import { colors } from '@/components/theme';
import { useSessions } from '@/hooks/useSessions';
import { useBookings, bookingKeys } from '@/hooks/useBookings';
import { useAuth } from '@/context/AuthContext';
import { hasConflict } from '@/utils/hasConflict';
import { distanceM } from '@/utils/distance';
import { markCheckedIn } from '@/services/bookingsApi';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { Ionicons } from '@expo/vector-icons';

export default function SessionDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const sessionId = Number(id);
  const sessionsQuery = useSessions();
  const session = sessionsQuery.data?.find((item) => item.id === sessionId);
  const { session: authSession } = useAuth();
  const userId = authSession?.user.id ?? 'guest';
  const bookingsQuery = useBookings(userId);
  const booking = bookingsQuery.data?.find((item) => item.session_id === sessionId);
  const client = useQueryClient();
  const checkedIn = useMutation({ mutationFn: markCheckedIn, onSuccess: () => client.invalidateQueries({ queryKey: bookingKeys.all(userId) }) });
  const [reminderId, setReminderId] = useState<string | null>(null);
  const [deviceError, setDeviceError] = useState('');
  const bookedSessions = useMemo(() => (sessionsQuery.data ?? []).filter((item) => (bookingsQuery.data ?? []).some((entry) => entry.session_id === item.id && item.id !== sessionId)), [sessionsQuery.data, bookingsQuery.data, sessionId]);
  const conflict = session ? hasConflict(session, bookedSessions) : null;
  async function checkIn() {
    if (!booking || !session) return;
    setDeviceError('');
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') { setDeviceError('Location access is needed to verify you are near the tutoring room. You can enable it in Settings.'); return; }
    try {
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const meters = distanceM(position.coords.latitude, position.coords.longitude, session.lat, session.lng);
      if (meters > 200) { setDeviceError(`You are about ${Math.round(meters)} m away. Check-in is available within 200 m of ${session.room}.`); return; }
      checkedIn.mutate(booking.id, { onSuccess: () => Alert.alert('Checked in', `You’re checked in for ${session.subject}.`) });
    } catch { setDeviceError('We could not read your location. Please try again near the room.'); }
  }
  async function toggleReminder() {
    if (!session) return;
    if (reminderId) { await Notifications.cancelScheduledNotificationAsync(reminderId); setReminderId(null); return; }
    const permission = await Notifications.requestPermissionsAsync();
    if (!permission.granted) { setDeviceError('Allow notifications in Settings to receive a session reminder.'); return; }
    const nextId = await Notifications.scheduleNotificationAsync({ content: { title: `Study time: ${session.subject}`, body: `Your tutoring session is at ${session.room}.` }, trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 } });
    setReminderId(nextId);
    setDeviceError('Reminder set. You’ll get a local notification in a few seconds.');
  }
  if (sessionsQuery.isLoading) return <View style={styles.center}><StatusView loading /></View>;
  if (sessionsQuery.isError) return <View style={styles.center}><StatusView error onRetry={() => void sessionsQuery.refetch()} /></View>;
  if (!session) return <View style={styles.center}><StatusView error /></View>;
  return <><Stack.Screen options={{ title: session.subject }} /><ScrollView contentContainerStyle={styles.page}>
    <View style={[styles.hero, { backgroundColor: `${session.color}18` }]}><View style={[styles.initial, { backgroundColor: session.color }]}><Text style={styles.initialText}>{session.subject.charAt(0)}</Text></View><Text style={styles.category}>{session.category.toUpperCase()} · PEER TUTORING</Text><Text style={styles.title}>{session.subject}</Text><Text style={styles.tutor}>with {session.tutor}</Text></View>
    <View style={styles.card}><Text style={styles.section}>Session details</Text><Info icon="calendar-outline" label={`${session.day} · ${session.start_time}–${session.end_time}`} /><Info icon="location-outline" label={session.room} /><Info icon="people-outline" label={`${session.seats} seats available`} /><Text style={styles.description}>{session.description}</Text></View>
    {conflict ? <View style={styles.warning}><Ionicons name="warning-outline" size={18} color={colors.warning} /><Text style={styles.warningText}>This overlaps with {conflict.subject}, {conflict.start_time}–{conflict.end_time}. You can still book it if needed.</Text></View> : null}
    {deviceError ? <Text accessibilityRole="alert" style={styles.notice}>{deviceError}</Text> : null}
    {booking ? <View style={styles.card}><View style={styles.bookedLine}><Text style={styles.section}>Your booking</Text><Text style={styles.bookedBadge}>{booking.checked_in ? 'CHECKED IN' : 'BOOKED'}</Text></View><Text style={styles.description}>Topic: {booking.topic}</Text><PrimaryButton title={booking.checked_in ? 'Checked in' : 'Check in near the room'} busy={checkedIn.isPending} disabled={booking.checked_in} onPress={() => void checkIn()} style={styles.action} /><PrimaryButton title={reminderId ? 'Cancel reminder' : 'Remind me'} variant="secondary" onPress={() => void toggleReminder()} style={styles.action} /></View> : <PrimaryButton title="Book this session" onPress={() => router.push({ pathname: '/book/[id]', params: { id: String(session.id) } })} style={styles.book} />}
  </ScrollView></>;
}
function Info({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) { return <View style={styles.info}><Ionicons name={icon} size={18} color={colors.teal} /><Text style={styles.infoText}>{label}</Text></View>; }
const styles = StyleSheet.create({ center: { flex: 1, justifyContent: 'center' }, page: { padding: 18, gap: 14, paddingBottom: 30 }, hero: { alignItems: 'center', borderRadius: 22, padding: 23 }, initial: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 14 }, initialText: { color: colors.white, fontSize: 25, fontWeight: '900' }, category: { color: colors.teal, fontSize: 9, letterSpacing: 1.5, fontWeight: '900' }, title: { color: colors.navy, fontSize: 24, fontWeight: '900', marginTop: 6, textAlign: 'center' }, tutor: { color: colors.muted, marginTop: 5 }, card: { backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: '#E7EEF2', padding: 17 }, section: { color: colors.navy, fontWeight: '800', fontSize: 15 }, info: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 }, infoText: { color: colors.ink, fontSize: 13, flex: 1 }, description: { color: colors.muted, lineHeight: 20, fontSize: 13, marginTop: 16 }, warning: { flexDirection: 'row', gap: 9, backgroundColor: colors.warningBg, borderRadius: 13, padding: 13, alignItems: 'flex-start' }, warningText: { flex: 1, color: colors.warning, fontSize: 12, lineHeight: 18, fontWeight: '600' }, notice: { color: colors.warning, fontSize: 12, lineHeight: 18, backgroundColor: colors.warningBg, borderRadius: 12, padding: 12 }, bookedLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, bookedBadge: { color: colors.teal, backgroundColor: colors.tealLight, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 7, fontWeight: '900', fontSize: 9, overflow: 'hidden' }, action: { marginTop: 12 }, book: { marginTop: 2 } });
