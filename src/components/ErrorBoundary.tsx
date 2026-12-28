import { Component, type ErrorInfo, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/PrimaryButton';
import { colors } from '@/components/theme';

type Props = { children: ReactNode };
type State = { failed: boolean };
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };
  static getDerivedStateFromError(): State { return { failed: true }; }
  componentDidCatch(error: Error, _info: ErrorInfo) { console.error('TutorHub screen error', error); }
  render() {
    if (this.state.failed) return <View style={styles.page}><Text style={styles.title}>That screen hit a snag.</Text><Text style={styles.copy}>Your saved bookings are safe. Try loading the screen again.</Text><PrimaryButton title="Try again" onPress={() => this.setState({ failed: false })} style={styles.button} /></View>;
    return this.props.children;
  }
}
const styles = StyleSheet.create({ page: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 28, backgroundColor: colors.canvas }, title: { color: colors.navy, fontWeight: '900', fontSize: 20 }, copy: { color: colors.muted, lineHeight: 20, textAlign: 'center', marginTop: 8 }, button: { marginTop: 18, minWidth: 150 } });
