import { memo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { TutorSession } from '@/types/tutoring';
import { colors } from '@/components/theme';

type Props = { session: TutorSession; booked?: boolean; conflict?: boolean; onPress: (session: TutorSession) => void };
function SessionCardView({ session, booked = false, conflict = false, onPress }: Props) {
  return <Pressable accessibilityRole="button" onPress={() => onPress(session)} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
    <View style={[styles.initial, { backgroundColor: `${session.color}18` }]}><Text style={[styles.letter, { color: session.color }]}>{session.subject.charAt(0)}</Text></View>
    <View style={styles.body}>
      <View style={styles.titleRow}><Text numberOfLines={1} style={styles.title}>{session.subject}</Text>{booked ? <Text style={styles.booked}>BOOKED</Text> : null}</View>
      <Text style={styles.meta}>{session.category} · {session.day}, {session.start_time}–{session.end_time}</Text>
      <Text numberOfLines={2} style={styles.description}>{session.description}</Text>
      <View style={styles.bottom}><Text numberOfLines={1} style={styles.tutor}>{session.tutor}</Text>{conflict ? <Text style={styles.conflict}>Conflict</Text> : null}</View>
    </View>
  </Pressable>;
}
export const SessionCard = memo(SessionCardView);
const styles = StyleSheet.create({ card: { flexDirection: 'row', gap: 13, padding: 15, backgroundColor: colors.white, borderRadius: 17, borderWidth: 1, borderColor: '#E7EEF2', marginBottom: 11, ...Platform.select({ ios: { shadowColor: '#102A43', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 5 } }, android: { elevation: 2 }, default: {} }) }, pressed: { opacity: 0.78, transform: [{ scale: 0.99 }] }, initial: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }, letter: { fontWeight: '800', fontSize: 20 }, body: { flex: 1, gap: 5 }, titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 }, title: { flex: 1, color: colors.ink, fontSize: 16, fontWeight: '800' }, booked: { color: colors.teal, backgroundColor: colors.tealLight, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6, fontSize: 9, fontWeight: '800', overflow: 'hidden' }, meta: { color: colors.teal, fontSize: 11, fontWeight: '700' }, description: { color: colors.muted, fontSize: 12, lineHeight: 17 }, bottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, tutor: { color: colors.muted, fontSize: 11, flex: 1 }, conflict: { color: colors.warning, fontSize: 10, fontWeight: '800' } });
