import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Text } from 'react-native';
import { demoMode } from './catalog';
import { demoCredentials, errorMessage, signIn } from './bookings';
import { useCarly } from './session';
import { Button, Card, ErrorText, Field, Muted, Screen, TextLink, Title, Wordmark, styles } from './ui';

export function SignIn({ returnTo = 'reservations', inline = false }: { returnTo?: 'car' | 'flat' | 'reservations'; inline?: boolean }) {
  const { setAuthSession, draft } = useCarly();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const destination = returnTo === 'car' && draft?.type === 'CAR' ? '/cars/booking'
    : returnTo === 'flat' && draft?.type === 'FLAT' ? '/apartments/booking' : '/reservations';
  async function submit() {
    if (submitting.current) return;
    if (!email.trim() || !password) { setError('Enter your email and password.'); return; }
    submitting.current = true;
    setBusy(true); setError('');
    try {
      const session = await signIn(email, password);
      setPassword('');
      setAuthSession(session);
      if (!inline) router.dismissTo(destination);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally { submitting.current = false; setBusy(false); }
  }
  return <Screen>
    <Wordmark />
    <Title>Sign in</Title>
    <Muted>{destination === '/reservations' ? 'Sign in to view your reservations.' : 'Sign in to continue your reservation.'}</Muted>
    <TextLink label="‹  Back" onPress={() => router.dismissTo(destination === '/reservations' ? '/' : destination)} />
    <Field label="Email" placeholder="Email address" value={email} onChangeText={setEmail}
      keyboardType="email-address" autoCapitalize="none" autoComplete="email" editable={!busy} />
    <Field label="Password" placeholder="Password" value={password} onChangeText={setPassword}
      secureTextEntry autoCapitalize="none" autoComplete="current-password" editable={!busy} />
    {error ? <ErrorText>{error}</ErrorText> : null}
    <Button label={busy ? 'Signing in…' : 'Sign in'} disabled={busy} onPress={submit} />
    {demoMode && <Card>
      <Text style={styles.strong}>Test account</Text>
      <Muted>{demoCredentials.email}</Muted>
      <Muted>{demoCredentials.password}</Muted>
      <Button secondary label="Use test account" disabled={busy} onPress={() => {
        setEmail(demoCredentials.email); setPassword(demoCredentials.password); setError('');
      }} />
    </Card>}
  </Screen>;
}
