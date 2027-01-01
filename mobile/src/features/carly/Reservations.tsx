import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { bookingStatus, bookingType, canCancel, cancelBooking, errorMessage, getBooking, isUnauthorized, listBookings, signOut, stayDates } from './bookings';
import { dateString, formatDateTime, money, shortDate } from './dates';
import { useCarly } from './session';
import { SignIn } from './SignIn';
import type { BookingType, MyBooking, Page, Session } from './types';
import { Button, Card, ErrorText, Icon, Muted, Row, Screen, StatusPill, TextLink, Title, palette, styles } from './ui';

function Status({ booking }: { booking: MyBooking }) {
  const status = bookingStatus(booking);
  const label = { CONFIRMED: 'Confirmed', CANCELLED: 'Cancelled', PENDING: 'Pending confirmation', FAILED: 'Failed', COMPLETED: 'Completed' }[status];
  const verified = booking.type !== 'FLAT' || booking.statusVerified;
  const tone = !verified || status === 'PENDING' ? 'warning' : status === 'CONFIRMED' ? 'success' : status === 'FAILED' ? 'danger' : 'neutral';
  return <>
    <StatusPill label={(verified ? '' : 'Last known: ') + label} tone={tone} />
    {booking.type === 'FLAT' && !booking.statusVerified && <ErrorText>Latest status could not be verified with Flatly.</ErrorText>}
  </>;
}

function BookingCard({ booking, onPress }: { booking: MyBooking; onPress?: () => void }) {
  return <Card onPress={onPress}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
      <Icon name={booking.type === 'CAR' ? 'car' : 'apartments'} size={19} color={palette.accent} />
      <Muted>{booking.type === 'CAR' ? 'Car rental' : 'Apartment stay'}</Muted>
    </View>
    <Text style={styles.subtitle}>{booking.itemName}</Text>
    <Muted>{booking.address}</Muted>
    <Text style={styles.body}>{booking.type === 'CAR'
      ? formatDateTime(booking.startDateTime) + ' – ' + formatDateTime(booking.endDateTime)
      : shortDate(booking.startDate) + ' – ' + shortDate(booking.endDate)}</Text>
    <Muted>{booking.type === 'CAR' ? booking.totalDays + ' days' : booking.totalNights + ' nights • ' + booking.guestsCount + ' guests'}</Muted>
    <Text style={styles.price}>{booking.totalPrice == null ? 'Final price pending' : money(booking.totalPrice)}</Text>
    <Status booking={booking} />
    {onPress && <Text style={styles.linkText}>View reservation ›</Text>}
  </Card>;
}

function Failure({ error, retry }: { error: string; retry: () => void }) {
  return error ? <><ErrorText>{error}</ErrorText><Button label="Try again" secondary onPress={retry} /></> : null;
}

function openBooking(booking: MyBooking) {
  router.push({ pathname: '/reservations-detail', params: { type: bookingType(booking), id: booking.id } });
}

export function Reservations() {
  const { authSession, draft } = useCarly();
  if (!authSession) return <SignIn returnTo="reservations" inline />;
  return <ReservationsList key={authSession.token} session={authSession} canResume={!!draft} />;
}
function ReservationsList({ session, canResume }: { session: Session; canResume: boolean }) {
  const { clearAuth, draft, bookingRevision } = useCarly();
  const [page, setPage] = useState<Page<MyBooking> | null>(null);
  const [pageNumber, setPageNumber] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [logoutBusy, setLogoutBusy] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const logoutGuard = useRef(false);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController();
    setLoading(true); setError(''); setPage(null);
    listBookings(session, pageNumber, controller.signal).then((value) => {
      if (controller.signal.aborted) return;
      if (value.totalPages > 0 && value.page >= value.totalPages) setPageNumber(value.totalPages - 1);
      else setPage(value);
    }).catch((failure) => {
      if (controller.signal.aborted) return;
      if (isUnauthorized(failure)) clearAuth();
      else setError(errorMessage(failure));
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [session, pageNumber, attempt, bookingRevision, clearAuth]));
  async function logout() {
    if (logoutGuard.current) return;
    logoutGuard.current = true;
    setLogoutBusy(true); setLogoutError('');
    try { await signOut(session); clearAuth(); }
    catch (failure) {
      if (isUnauthorized(failure)) clearAuth();
      else setLogoutError(errorMessage(failure));
    } finally { logoutGuard.current = false; setLogoutBusy(false); }
  }
  const upcoming = page?.content.filter((item) => ['CONFIRMED', 'PENDING'].includes(bookingStatus(item))) ?? [];
  const past = page?.content.filter((item) => !['CONFIRMED', 'PENDING'].includes(bookingStatus(item))) ?? [];
  return <Screen>
    <Title>My reservations</Title>
    <Muted>Cars and stays in one place.</Muted>
    <Card>
      <Text style={styles.strong}>{session.user.firstName} {session.user.lastName}</Text>
      <Muted>{session.user.email}</Muted>
      <Button secondary label={logoutBusy ? 'Signing out…' : 'Sign out'} disabled={logoutBusy} onPress={logout} />
      {logoutError ? <><ErrorText>{logoutError}</ErrorText><TextLink label="Clear local session" onPress={clearAuth} /></> : null}
    </Card>
    {canResume && <Button secondary label="Return to booking" onPress={() => router.dismissTo(draft?.type === 'FLAT' ? '/apartments/booking' : '/cars/booking')} />}
    {loading && <ActivityIndicator size="large" color={palette.accent} />}
    <Failure error={error} retry={() => setAttempt((value) => value + 1)} />
    {page && <>
      {page.totalElements === 0 ? <Card><Text style={styles.subtitle}>No reservations yet</Text><Muted>Your reservations will appear here.</Muted></Card> : <>
        <Text style={styles.subtitle}>Upcoming reservations</Text>
        {upcoming.length ? upcoming.map((booking) => <BookingCard booking={booking} key={booking.type + booking.id} onPress={() => openBooking(booking)} />) : <Muted>No upcoming reservations on this page.</Muted>}
        <Text style={styles.subtitle}>Past and cancelled reservations</Text>
        {past.length ? past.map((booking) => <BookingCard booking={booking} key={booking.type + booking.id} onPress={() => openBooking(booking)} />) : <Muted>No past reservations on this page.</Muted>}
      </>}
      {page.totalPages > 1 && <Row>
        <View style={{ flex: 1 }}><Button secondary label="Previous" disabled={page.page === 0} onPress={() => setPageNumber(page.page - 1)} /></View>
        <Muted>{page.page + 1} / {page.totalPages}</Muted>
        <View style={{ flex: 1 }}><Button secondary label="Next" disabled={page.page + 1 >= page.totalPages} onPress={() => setPageNumber(page.page + 1)} /></View>
      </Row>}
      <Button secondary label="Refresh reservations" onPress={() => setAttempt((value) => value + 1)} />
    </>}
    <Button label="Back to car search" onPress={() => router.dismissTo('/')} />
    <Button secondary label="Find apartments" onPress={() => router.dismissTo('/apartments')} />
  </Screen>;
}

export function BookingResult({ cancellation = false, type, id }: { cancellation?: boolean; type?: string; id?: string }) {
  const { authSession, lastBooking, setLastBooking, setFlatForm, setCarForm, markBookingsChanged, clearAuth } = useCarly();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!authSession || !lastBooking || lastBooking.userId !== authSession.user.id || bookingType(lastBooking) !== type || lastBooking.id !== id) return <Screen>
    <Title>Reservation</Title><Button label="My reservations" onPress={() => router.dismissTo('/reservations')} />
  </Screen>;
  const confirmed = !cancellation && lastBooking.status === 'CONFIRMED' && (lastBooking.type === 'CAR' || lastBooking.statusVerified);
  const cancelled = lastBooking.status === 'CANCELLED' && (lastBooking.type === 'CAR' || lastBooking.statusVerified);
  async function refresh() {
    if (busy || !authSession || !lastBooking) return;
    setBusy(true); setError('');
    try {
      setLastBooking(await getBooking(authSession, bookingType(lastBooking), lastBooking.id));
      markBookingsChanged();
    } catch (failure) {
      if (isUnauthorized(failure)) { clearAuth(); router.dismissTo('/reservations'); }
      else setError(errorMessage(failure));
    } finally { setBusy(false); }
  }
  function otherSearch() {
    if (!lastBooking) return;
    if (lastBooking.type === 'CAR') {
      setFlatForm((old) => ({ ...old, city: lastBooking.city, ...stayDates(lastBooking) }));
      router.dismissTo('/apartments');
    } else {
      const start = lastBooking.startDate < dateString(new Date()) ? dateString(new Date()) : lastBooking.startDate;
      setCarForm((old) => ({ ...old, city: lastBooking.city, start, end: lastBooking.endDate }));
      router.dismissTo('/');
    }
  }
  return <Screen>
    <View style={{ alignSelf: 'flex-start', borderRadius: 12, padding: 10, backgroundColor: confirmed ? palette.successBg : cancelled ? palette.grey : palette.warningBg }}>
      <Icon name={confirmed ? 'check' : cancelled ? 'cancel' : 'info'} size={42} color={confirmed ? palette.success : cancelled ? palette.muted : palette.warning} />
    </View>
    <Title>{cancelled ? 'Reservation cancelled' : confirmed ? 'Reservation confirmed!' : cancellation ? 'Cancellation status' : lastBooking.status === 'FAILED' ? 'Reservation failed' : 'Reservation status'}</Title>
    <Muted>{cancelled ? 'Your reservation has been cancelled.' : confirmed ? 'Your reservation is ready.' : cancellation ? 'Cancellation has not been confirmed. Check the latest reservation status.' : lastBooking.status === 'FAILED' ? 'No confirmed reservation was created.' : 'Check the latest status of your reservation.'}</Muted>
    <BookingCard booking={lastBooking} />
    <Muted>Reservation ID: {lastBooking.id}</Muted>
    {error ? <ErrorText>{error}</ErrorText> : null}
    <Button secondary label={busy ? 'Checking…' : 'Refresh status'} disabled={busy} onPress={refresh} />
    <Button label="My reservations" onPress={() => router.dismissTo('/reservations')} />
    {confirmed && <Button secondary label={lastBooking.type === 'CAR' ? 'Find an apartment' : 'Find a car'} onPress={otherSearch} />}
    <TextLink label="Back to home" onPress={() => router.dismissTo('/')} />
  </Screen>;
}

export function ReservationDetail({ type, id, cancellation = false }: { type?: BookingType; id?: string; cancellation?: boolean }) {
  const { authSession } = useCarly();
  if (!authSession || !type || !id) return <Screen><Title>Reservation</Title>
    <Button label="My reservations" onPress={() => router.dismissTo('/reservations')} /></Screen>;
  return <ReservationDetailContent key={authSession.token + ':' + type + ':' + id} session={authSession} type={type} id={id} cancellation={cancellation} />;
}
function ReservationDetailContent({ session, type, id, cancellation }: { session: Session; type: BookingType; id: string; cancellation: boolean }) {
  const { clearAuth, markBookingsChanged, setLastBooking } = useCarly();
  const [booking, setBooking] = useState<MyBooking | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController();
    setLoading(true); setError(''); setBooking(null);
    getBooking(session, type, id, controller.signal).then((value) => {
      if (!controller.signal.aborted) setBooking(value);
    }).catch((failure) => {
      if (controller.signal.aborted) return;
      if (isUnauthorized(failure)) { clearAuth(); router.dismissTo('/reservations'); }
      else setError(errorMessage(failure));
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [session, type, id, attempt, clearAuth]));
  async function cancel() {
    if (submitting.current || !booking || !canCancel(booking)) return;
    submitting.current = true;
    setBusy(true); setError('');
    try {
      const result = await cancelBooking(session, type, id);
      setBooking(result);
      markBookingsChanged();
      setLastBooking(result);
      router.replace({ pathname: '/booking-result', params: { action: 'cancel', type: bookingType(result), id: result.id } });
    } catch (failure) {
      if (isUnauthorized(failure)) { clearAuth(); router.dismissTo('/reservations'); }
      else {
        setError(errorMessage(failure) + ' Refresh the reservation to check its current status before trying again.');
        setBooking(null);
      }
    } finally { submitting.current = false; setBusy(false); }
  }
  return <Screen>
    <Title>{cancellation ? 'Cancel reservation' : 'Reservation details'}</Title>
    <TextLink label={cancellation ? '‹  Back to details' : '‹  My reservations'} onPress={() => {
      if (busy) return;
      if (cancellation) router.dismissTo({ pathname: '/reservations-detail', params: { type, id } });
      else router.dismissTo('/reservations');
    }} />
    {loading && <ActivityIndicator size="large" color={palette.accent} />}
    <Failure error={error} retry={() => setAttempt((value) => value + 1)} />
    {booking && <>
      <BookingCard booking={booking} />
      <Muted>Reservation ID: {booking.id}</Muted>
      {booking.cancelledAt && <Muted>Cancelled: {formatDateTime(booking.cancelledAt)}</Muted>}
      {canCancel(booking) ? cancellation ? <>
        <Muted>Are you sure you want to cancel this reservation?</Muted>
        <Button label={busy ? 'Cancelling…' : 'Confirm cancellation'} disabled={busy} onPress={cancel} />
        <Button secondary label="Keep reservation" disabled={busy} onPress={() => router.dismissTo({ pathname: '/reservations-detail', params: { type, id } })} />
      </> : <Button label="Cancel reservation" secondary onPress={() => router.push({ pathname: '/reservations-cancel', params: { type, id } })} />
        : <Muted>{booking.status === 'CANCELLED' ? 'This reservation has already been cancelled.' : 'Cancellation is not currently available.'}</Muted>}
      <Button secondary label="Refresh status" disabled={busy} onPress={() => setAttempt((value) => value + 1)} />
    </>}
  </Screen>;
}
