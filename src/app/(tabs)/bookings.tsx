import { useCallback, useMemo } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';
import { colors } from '@/components/theme';
import { useAuth } from '@/context/AuthContext';
import { useBookings, bookingKeys } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import { cancelBooking } from '@/services/bookingsApi';
import type { TutorSession } from '@/types/tutoring';

export default function BookingsScreen() {
  const { session } = useAuth();
  const userId = session?.user.id ?? 'guest';
  const client = useQueryClient();
  const bookingsQuery = useBookings(userId);
  const sessionsQuery = useSessions();
  const cancel = useMutation({ mutationFn: cancelBooking, onSuccess: () => client.invalidateQueries({ queryKey: bookingKeys.all(userId) }) });
  const sessionsById = useMemo(() => new Map((sessionsQuery.data ?? []).map((item) => [item.id, item])), [sessionsQuery.data]);
  const items = (bookingsQuery.data ?? []).flatMap((booking) => { const item = sessionsById.get(booking.session_id); return item ? [{ booking, session: item }] : []; });
  function confirmCancel(bookingId: number) { Alert.alert('Cancel this booking?', 'Your seat will be released.', [{ text: 'Keep booking', style: 'cancel' }, { text: 'Cancel booking', style: 'destructive', onPress: () => cancel.mutate(bookingId) }]); }
  const openSession = useCallback((item: TutorSession) => router.push({ pathname: '/session/[id]', params: { id: String(item.id) } }), []);
  if (bookingsQuery.isLoading || sessionsQuery.isLoading) return <View style={styles.center}><StatusView loading /></View>;
  if (bookingsQuery.isError || sessionsQuery.isError) return <View style={styles.center}><StatusView error onRetry={() => { void bookingsQuery.refetch(); void sessionsQuery.refetch(); }} /></View>;
  return <FlatList data={items} keyExtractor={({ booking }) => String(booking.id)} contentContainerStyle={[styles.list, !items.length && styles.emptyList]} ListHeaderComponent={<View style={styles.header}><Text style={styles.eyebrow}>YOUR LEARNING PLAN</Text><Text style={styles.title}>My Bookings</Text><Text style={styles.copy}>Your upcoming peer tutoring sessions.</Text></View>} renderItem={({ item }) => <View><SessionCard session={item.session} booked onPress={openSession} /><View style={styles.actions}><Text style={styles.topic} numberOfLines={1}>Topic: {item.booking.topic}</Text><Text onPress={() => confirmCancel(item.booking.id)} style={styles.cancel}>Cancel</Text></View></View>} ListEmptyComponent={<Text style={styles.empty}>You haven’t booked a session yet. Browse Sessions to find a tutor.</Text>} refreshControl={<RefreshControl refreshing={bookingsQuery.isRefetching || sessionsQuery.isRefetching} onRefresh={() => { void bookingsQuery.refetch(); void sessionsQuery.refetch(); }} tintColor={colors.teal} />} />;
}
const styles = StyleSheet.create({ center: { flex: 1, justifyContent: 'center' }, list: { padding: 18, paddingBottom: 26, backgroundColor: colors.canvas, flexGrow: 1 }, emptyList: { flexGrow: 1 }, header: { paddingTop: 5, paddingBottom: 18 }, eyebrow: { color: colors.teal, fontSize: 9, letterSpacing: 1.8, fontWeight: '900' }, title: { color: colors.navy, fontSize: 26, fontWeight: '900', marginTop: 7 }, copy: { color: colors.muted, marginTop: 5 }, actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: -6, paddingHorizontal: 4, paddingBottom: 12 }, topic: { color: colors.muted, fontSize: 11, flex: 1 }, cancel: { color: colors.danger, fontSize: 12, fontWeight: '800', padding: 6 }, empty: { textAlign: 'center', color: colors.muted, padding: 24, lineHeight: 20 }, });
