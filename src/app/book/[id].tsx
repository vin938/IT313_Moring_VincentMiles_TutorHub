import { useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { colors } from '@/components/theme';
import { useAuth } from '@/context/AuthContext';
import { useSessions } from '@/hooks/useSessions';
import { useBookings, bookingKeys } from '@/hooks/useBookings';
import { createBooking } from '@/services/bookingsApi';
import { hasConflict } from '@/utils/hasConflict';

export default function BookSessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const sessionId = Number(id);
  const sessionsQuery = useSessions();
  const session = sessionsQuery.data?.find((item) => item.id === sessionId);
  const { session: authSession } = useAuth();
  const userId = authSession?.user.id ?? 'guest';
  const bookingsQuery = useBookings(userId);
  const client = useQueryClient();
  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [studentError, setStudentError] = useState('');
  const [topicError, setTopicError] = useState('');
  const bookedSessions = useMemo(() => (sessionsQuery.data ?? []).filter((item) => (bookingsQuery.data ?? []).some((booking) => booking.session_id === item.id && item.id !== sessionId)), [sessionsQuery.data, bookingsQuery.data, sessionId]);
  const conflict = session ? hasConflict(session, bookedSessions) : null;
  const mutation = useMutation({ mutationFn: createBooking, onSuccess: async () => { await client.invalidateQueries({ queryKey: bookingKeys.all(userId) }); await client.invalidateQueries({ queryKey: ['sessions'] }); Alert.alert('You’re booked!', `${session?.subject} is now in My Bookings.`); router.back(); } });
  function submit() {
    const nextStudentError = /^\d{10}$/.test(studentId.trim()) ? '' : 'Student ID must be exactly 10 digits.';
    const nextTopicError = topic.trim().length >= 5 ? '' : 'Tell your tutor what you want to work on (at least 5 characters).';
    setStudentError(nextStudentError); setTopicError(nextTopicError);
    if (nextStudentError || nextTopicError || !session) return;
    if ((bookingsQuery.data ?? []).some((booking) => booking.session_id === session.id)) { setStudentError('You already booked this session.'); return; }
    mutation.mutate({ user_id: userId, session_id: session.id, student_id: studentId.trim(), topic: topic.trim() });
  }
  return <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 70 : 10}><ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
    <Text style={styles.eyebrow}>BOOK A PEER TUTOR</Text><Text style={styles.title}>{session?.subject ?? 'Session'}</Text><Text style={styles.copy}>{session ? `${session.day} · ${session.start_time}–${session.end_time} · ${session.room}` : 'Session details are loading.'}</Text>
    <View style={styles.form}><FormField label="Student ID" value={studentId} onChangeText={(value) => { setStudentId(value.replace(/\D/g, '').slice(0, 10)); setStudentError(''); }} keyboardType="number-pad" placeholder="10-digit student ID" maxLength={10} error={studentError} /><FormField label="What do you want help with?" value={topic} onChangeText={(value) => { setTopic(value); setTopicError(''); }} placeholder="For example, practice linked lists" multiline textAlignVertical="top" style={styles.multiline} error={topicError} />
      {conflict ? <View style={styles.warning}><Text style={styles.warningTitle}>Schedule conflict</Text><Text style={styles.warningCopy}>This overlaps with {conflict.subject}, {conflict.start_time}–{conflict.end_time}. Check your schedule before booking both.</Text></View> : null}
      {mutation.isError ? <Text accessibilityRole="alert" style={styles.error}>{mutation.error instanceof Error ? mutation.error.message : 'We could not save your booking. Please try again.'}</Text> : null}
      <PrimaryButton title={mutation.isPending ? 'Booking…' : conflict ? 'Book anyway' : 'Confirm booking'} busy={mutation.isPending} disabled={!session} onPress={submit} style={styles.action} />
    </View>
  </ScrollView></KeyboardAvoidingView>;
}
const styles = StyleSheet.create({ flex: { flex: 1 }, page: { flexGrow: 1, padding: 20, backgroundColor: colors.canvas }, eyebrow: { color: colors.teal, letterSpacing: 1.6, fontWeight: '900', fontSize: 9 }, title: { color: colors.navy, fontSize: 25, fontWeight: '900', marginTop: 7 }, copy: { color: colors.muted, lineHeight: 19, marginTop: 5, marginBottom: 20, fontSize: 12 }, form: { padding: 17, backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: '#E7EEF2' }, multiline: { minHeight: 88, paddingTop: 13 }, warning: { backgroundColor: colors.warningBg, padding: 12, borderRadius: 12, marginBottom: 14 }, warningTitle: { color: colors.warning, fontWeight: '900', fontSize: 13 }, warningCopy: { color: colors.warning, lineHeight: 18, fontSize: 12, marginTop: 4 }, error: { color: colors.danger, marginBottom: 12, fontSize: 12 }, action: { marginTop: 4 } });
