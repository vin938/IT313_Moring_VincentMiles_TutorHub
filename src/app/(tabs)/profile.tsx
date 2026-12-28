import { useState } from 'react';
import { Alert, Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { PrimaryButton } from '@/components/PrimaryButton';
import { colors } from '@/components/theme';
import { useProfileStore } from '@/store/useProfileStore';
import { useAuth } from '@/context/AuthContext';

export default function ProfileScreen() {
  const photoUri = useProfileStore((state) => state.photoUri);
  const setPhotoUri = useProfileStore((state) => state.setPhotoUri);
  const { session, isGuest, signOut } = useAuth();
  const [busy, setBusy] = useState(false);
  async function choosePhoto(source: 'library' | 'camera') {
    setBusy(true);
    try {
      if (source === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (permission.status !== 'granted') {
          if (!permission.canAskAgain) Alert.alert('Camera access is off', 'Enable camera access in Settings to take a profile photo.', [{ text: 'Not now', style: 'cancel' }, { text: 'Open Settings', onPress: () => void Linking.openSettings() }]);
          else Alert.alert('Camera access needed', 'Allow camera access to take a profile photo.');
          return;
        }
      } else {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (permission.status !== 'granted') { Alert.alert('Photo access needed', 'Allow photo access to choose a profile picture.'); return; }
      }
      const result = source === 'camera'
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.85 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.85 });
      if (!result.canceled && result.assets[0]?.uri) setPhotoUri(result.assets[0].uri);
    } catch { Alert.alert('Photo unavailable', 'We could not open the photo tool. Please try again.'); }
    finally { setBusy(false); }
  }
  async function logOut() { try { await signOut(); router.replace('/'); } catch { Alert.alert('Could not sign out', 'Please try again.'); } }
  const identity = session?.user.email ?? (isGuest ? 'Demo learner' : 'Not signed in');
  return <View style={styles.page}>
    <Text style={styles.eyebrow}>YOUR ACCOUNT</Text><Text style={styles.heading}>Profile</Text>
    <View style={styles.profileCard}><View style={styles.avatarWrap}>{photoUri ? <Image source={{ uri: photoUri }} style={styles.avatar} /> : <View style={styles.avatarFallback}><Ionicons name="person" size={38} color={colors.teal} /></View>}<Pressable accessibilityRole="button" accessibilityLabel="Choose profile photo" onPress={() => Alert.alert('Profile photo', 'Choose a photo source', [{ text: 'Cancel', style: 'cancel' }, { text: 'Photo library', onPress: () => void choosePhoto('library') }, { text: 'Take photo', onPress: () => void choosePhoto('camera') }])} style={styles.edit}><Ionicons name="camera" size={15} color={colors.white} /></Pressable></View><Text style={styles.name}>{isGuest ? 'Demo learner' : session?.user.email?.split('@')[0] ?? 'Welcome'}</Text><Text style={styles.email}>{identity}</Text><Text style={styles.campus}>Villanueva Campus</Text></View>
    <View style={styles.actions}><Text style={styles.section}>Profile photo</Text><Text style={styles.copy}>Use a photo so your tutoring profile feels like yours.</Text><PrimaryButton title="Choose photo" variant="secondary" onPress={() => void choosePhoto('library')} busy={busy} style={styles.button} /><PrimaryButton title="Take photo" variant="secondary" onPress={() => void choosePhoto('camera')} disabled={busy} style={styles.button} />{photoUri ? <Text onPress={() => setPhotoUri(null)} style={styles.remove}>Remove photo</Text> : null}</View>
    <View style={styles.footer}><Text style={styles.version}>TutorHub · Peer learning at Villanueva</Text><PrimaryButton title={isGuest ? 'Back to sign in' : 'Sign out'} variant="secondary" onPress={() => void logOut()} style={styles.button} /></View>
  </View>;
}
const styles = StyleSheet.create({ page: { flex: 1, padding: 19, backgroundColor: colors.canvas }, eyebrow: { color: colors.teal, fontSize: 9, letterSpacing: 1.8, fontWeight: '900' }, heading: { color: colors.navy, fontSize: 26, fontWeight: '900', marginTop: 7, marginBottom: 18 }, profileCard: { backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: '#E7EEF2', padding: 21, alignItems: 'center' }, avatarWrap: { position: 'relative', marginBottom: 13 }, avatar: { width: 92, height: 92, borderRadius: 32 }, avatarFallback: { width: 92, height: 92, borderRadius: 32, backgroundColor: '#DDF2ED', alignItems: 'center', justifyContent: 'center' }, edit: { position: 'absolute', right: -5, bottom: -4, width: 31, height: 31, borderRadius: 12, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: colors.white }, name: { color: colors.navy, fontWeight: '900', fontSize: 18, textTransform: 'capitalize' }, email: { color: colors.muted, marginTop: 4, fontSize: 12 }, campus: { color: colors.teal, fontWeight: '800', fontSize: 11, marginTop: 8 }, actions: { marginTop: 19, backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: '#E7EEF2', padding: 16 }, section: { color: colors.navy, fontWeight: '800', fontSize: 15 }, copy: { color: colors.muted, fontSize: 12, marginTop: 5, marginBottom: 8, lineHeight: 18 }, button: { marginTop: 9 }, remove: { color: colors.danger, textAlign: 'center', marginTop: 13, fontSize: 12, fontWeight: '700' }, footer: { marginTop: 'auto', paddingTop: 18 }, version: { textAlign: 'center', color: colors.muted, fontSize: 11, marginBottom: 12 } });
