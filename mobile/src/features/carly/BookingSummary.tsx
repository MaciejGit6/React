import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Text } from 'react-native';
import { bookingType, createBooking, errorMessage, isUnauthorized } from './bookings';
import { formatDateTime, money, shortDate } from './dates';
import { useCarly } from './session';
import { Button, Card, ErrorText, Muted, Photo, Screen, TextLink, Title, styles } from './ui';

export function BookingSummary({ flat = false }: { flat?: boolean }) {
  const { draft, setDraft, authSession, clearAuth, setLastBooking, markBookingsChanged } = useCarly();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const home = flat ? '/apartments' : '/';
  const returnTo = flat ? 'flat' : 'car';
  if (!draft || draft.type !== (flat ? 'FLAT' : 'CAR')) return <Screen><Title>Booking summary</Title><Button label="Search offers" onPress={() => router.dismissTo(home)} /></Screen>;
  function login() {
    router.push({ pathname: '/sign-in', params: { returnTo } });
  }
  async function confirm() {
    if (submitting.current || !draft) return;
    if (!authSession) { login(); return; }
    if (Date.parse(authSession.expiresAt) <= Date.now()) { clearAuth(); login(); return; }
    submitting.current = true;
    setBusy(true); setError('');
    try {
      const booking = await createBooking(authSession, draft);
      setLastBooking(booking);
      markBookingsChanged();
      setDraft((current) => current === draft ? null : current);
      router.replace({ pathname: '/booking-result', params: { type: bookingType(booking), id: booking.id } });
    } catch (failure) {
      if (isUnauthorized(failure)) { clearAuth(); login(); }
      else setError(errorMessage(failure));
    } finally { submitting.current = false; setBusy(false); }
  }
  return <Screen>
    <Title>Booking summary</Title>
    <Muted>Review your {flat ? 'apartment' : 'car'} and dates.</Muted>
    <TextLink label="‹  Back to details" onPress={() => { if (!busy) router.dismissTo(flat ? '/apartments/details' : '/cars/details'); }} />
    <Card>
      <Photo compact flat={flat} offerId={draft.offer.id} url={draft.offer.images[0]} />
      <Text style={styles.subtitle}>{draft.offer.name}</Text>
      <Muted>{draft.offer.address}</Muted>
      <Text style={styles.body}>{draft.type === 'CAR'
        ? formatDateTime(draft.search.startDateTime) + ' – ' + formatDateTime(draft.search.endDateTime)
        : shortDate(draft.search.startDate) + ' – ' + shortDate(draft.search.endDate)}</Text>
      <Muted>{draft.type === 'CAR' ? draft.offer.totalDays + ' days' : draft.offer.totalNights + ' nights • ' + draft.search.guests + ' guests'}</Muted>
      <Muted>Total price</Muted>
      <Text style={styles.price}>{money(draft.offer.totalPrice)}</Text>
    </Card>
    {authSession ? <Card><Muted>Reserved for</Muted><Text style={styles.body}>{authSession.user.firstName} {authSession.user.lastName}</Text><Muted>{authSession.user.email}</Muted></Card>
      : <Muted>Sign in to confirm your reservation.</Muted>}
    {error ? <ErrorText>{error}</ErrorText> : null}
    <Button label={busy ? 'Confirming…' : 'Confirm reservation'} disabled={busy} onPress={confirm} />
  </Screen>;
}
