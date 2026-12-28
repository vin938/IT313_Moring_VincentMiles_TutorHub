import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { colors } from '@/components/theme';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }) });

function AppStack() {
  const { session, isGuest, loading } = useAuth();
  const signedIn = Boolean(session) || isGuest;
  return <Stack screenOptions={{ headerStyle: { backgroundColor: colors.white }, headerTintColor: colors.navy, headerTitleStyle: { fontWeight: '800' }, contentStyle: { backgroundColor: colors.canvas } }}>
    <Stack.Screen name="index" options={{ headerShown: false }} />
    <Stack.Protected guard={!loading && !signedIn}><Stack.Screen name="register" options={{ title: 'Create account', presentation: 'modal' }} /></Stack.Protected>
    <Stack.Protected guard={!loading && signedIn}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="session/[id]" options={{ title: 'Session details' }} />
      <Stack.Screen name="book/[id]" options={{ title: 'Book session', presentation: 'modal' }} />
    </Stack.Protected>
  </Stack>;
}

export default function RootLayout() {
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } }));
  return <ErrorBoundary><QueryClientProvider client={queryClient}><AuthProvider><StatusBar style="dark" /><AppStack /></AuthProvider></QueryClientProvider></ErrorBoundary>;
}
