import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/components/theme';
import { useAuth } from '@/context/AuthContext';
import { useBookings } from '@/hooks/useBookings';

export default function TabsLayout() {
  const { session, isGuest } = useAuth();
  const userId = session?.user.id ?? 'guest';
  const bookings = useBookings(isGuest || session ? userId : 'signed-out').data ?? [];
  return <Tabs screenOptions={({ route }) => ({ headerShown: false, tabBarActiveTintColor: colors.teal, tabBarInactiveTintColor: colors.muted, tabBarStyle: { height: 62, paddingTop: 7, paddingBottom: 7, borderTopColor: '#E5EDF1', backgroundColor: colors.white }, tabBarLabelStyle: { fontSize: 10, fontWeight: '700' }, tabBarIcon: ({ color, size }) => { const icon = route.name === 'index' ? 'grid-outline' : route.name === 'bookings' ? 'calendar-outline' : 'person-circle-outline'; return <Ionicons name={icon} size={size} color={String(color)} />; } })}>
    <Tabs.Screen name="index" options={{ title: 'Sessions' }} />
    <Tabs.Screen name="bookings" options={{ title: 'My Bookings', tabBarBadge: bookings.length || undefined, tabBarBadgeStyle: { backgroundColor: "#0F766E", color: "#FFFFFF", fontSize: 10 } }} />
    <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
  </Tabs>;
}


