import { useCallback, useMemo } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';
import { colors } from '@/components/theme';
import { CATEGORIES } from '@/types/tutoring';
import type { Booking, TutorSession } from '@/types/tutoring';
import { useFilterStore } from '@/store/useFilterStore';
import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';
import { useAuth } from '@/context/AuthContext';
import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';

const EMPTY_SESSIONS: TutorSession[] = [];
const EMPTY_BOOKINGS: Booking[] = [];

export default function SessionsScreen() {
  const query = useFilterStore((state) => state.query);
  const category = useFilterStore((state) => state.category);
  const setQuery = useFilterStore((state) => state.setQuery);
  const setCategory = useFilterStore((state) => state.setCategory);
  const clear = useFilterStore((state) => state.clear);
  const sessionsQuery = useSessions();
  const { session } = useAuth();
  const userId = session?.user.id ?? 'guest';
  const bookingsQuery = useBookings(userId);
  const sessions = sessionsQuery.data ?? EMPTY_SESSIONS;
  const bookings = bookingsQuery.data ?? EMPTY_BOOKINGS;
  const bookedIds = useMemo(() => new Set(bookings.map((booking) => booking.session_id)), [bookings]);
  const bookedSessions = useMemo(() => sessions.filter((item) => bookedIds.has(item.id)), [sessions, bookedIds]);
  const filtered = useMemo(() => filterSessions(sessions, query, category), [sessions, query, category]);
  const conflictingIds = useMemo(() => new Set(filtered.filter((item) => hasConflict(item, bookedSessions)).map((item) => item.id)), [filtered, bookedSessions]);
  const openSession = useCallback((item: TutorSession) => router.push({ pathname: '/session/[id]', params: { id: String(item.id) } }), []);
  const header = <View>
    <View style={styles.topline}><View><Text style={styles.eyebrow}>VILLANUEVA CAMPUS</Text><Text style={styles.greeting}>Find your next study win.</Text></View><View style={styles.avatar}><Text style={styles.avatarText}>T</Text></View></View>
    <Text style={styles.subhead}>Peer tutoring that fits your schedule.</Text>
    <View style={styles.search}><Text style={styles.searchIcon}>⌕</Text><TextInput accessibilityLabel="Search by subject or tutor" value={query} onChangeText={setQuery} placeholder="Search subjects or tutors" placeholderTextColor="#829AB1" style={styles.input} returnKeyType="search" /></View>
    <View style={styles.filterTop}><Text style={styles.sectionLabel}>Browse topics</Text><Pressable onPress={clear}><Text style={styles.clear}>Clear</Text></Pressable></View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
      {(['All', ...CATEGORIES] as const).map((item) => <Pressable key={item} onPress={() => setCategory(item)} style={[styles.chip, category === item && styles.activeChip]}><Text style={[styles.chipText, category === item && styles.activeChipText]}>{item}</Text></Pressable>)}
    </ScrollView>
    <View style={styles.listHeading}><Text style={styles.sectionLabel}>Available sessions</Text><Text style={styles.count}>{filtered.length} sessions</Text></View>
  </View>;
  if (sessionsQuery.isLoading) return <View style={styles.center}><StatusView loading /></View>;
  if (sessionsQuery.isError) return <View style={styles.center}><StatusView error onRetry={() => void sessionsQuery.refetch()} /></View>;
  return <FlatList data={filtered} keyExtractor={(item) => String(item.id)} renderItem={({ item }) => <SessionCard session={item} booked={bookedIds.has(item.id)} conflict={conflictingIds.has(item.id)} onPress={openSession} />} ListHeaderComponent={header} ListEmptyComponent={<Text style={styles.empty}>No sessions match your search.</Text>} contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={sessionsQuery.isRefetching} onRefresh={() => { void sessionsQuery.refetch(); void bookingsQuery.refetch(); }} tintColor={colors.teal} />} />;
}
const styles = StyleSheet.create({ list: { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 22, flexGrow: 1, backgroundColor: colors.canvas }, center: { flex: 1, justifyContent: 'center' }, topline: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, eyebrow: { color: colors.teal, letterSpacing: 1.8, fontSize: 9, fontWeight: '900' }, greeting: { color: colors.navy, fontWeight: '900', fontSize: 23, marginTop: 7, maxWidth: 260 }, avatar: { width: 45, height: 45, borderRadius: 15, backgroundColor: '#DDF2ED', alignItems: 'center', justifyContent: 'center' }, avatarText: { color: colors.teal, fontSize: 20, fontWeight: '900' }, subhead: { color: colors.muted, marginTop: 7, fontSize: 13 }, search: { flexDirection: 'row', alignItems: 'center', height: 50, borderRadius: 14, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, marginTop: 19, paddingHorizontal: 13 }, searchIcon: { color: colors.teal, fontSize: 24, marginRight: 8 }, input: { flex: 1, color: colors.ink, fontSize: 14 }, filterTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20 }, sectionLabel: { color: colors.navy, fontSize: 15, fontWeight: '800' }, clear: { color: colors.teal, fontWeight: '700', fontSize: 12 }, chips: { gap: 8, paddingVertical: 11 }, chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 99, backgroundColor: colors.white, borderColor: colors.border, borderWidth: 1 }, activeChip: { backgroundColor: colors.navy, borderColor: colors.navy }, chipText: { fontSize: 12, fontWeight: '700', color: colors.muted }, activeChipText: { color: colors.white }, listHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, marginBottom: 12 }, count: { fontSize: 11, color: colors.muted }, empty: { color: colors.muted, textAlign: 'center', padding: 30, fontSize: 13 } });
