import { router } from 'expo-router';
import { Text } from 'react-native';
import { formatDateTime, money, shortDate } from './dates';
import { useCarly } from './session';
import { Button, Card, Muted, Screen, TextLink, Title, styles } from './ui';

export function BookingSummary({ flat = false }: { flat?: boolean }) {
  const { draft } = useCarly();
  const home = flat ? '/apartments' : '/';
  if (!draft || draft.type !== (flat ? 'FLAT' : 'CAR')) return <Screen><Title>Booking summary</Title><Button label="Search offers" onPress={() => router.dismissTo(home)} /></Screen>;
  return <Screen>
    <Title>Booking summary</Title>
    <Muted>Review your {flat ? 'apartment' : 'car'} and dates.</Muted>
    <TextLink label="‹  Back to details" onPress={() => router.dismissTo(flat ? '/apartments/details' : '/cars/details')} />
    <Card>
      <Text style={styles.subtitle}>{draft.offer.name}</Text>
      <Muted>{draft.offer.address}</Muted>
      <Text style={styles.body}>{draft.type === 'CAR'
        ? formatDateTime(draft.search.startDateTime) + ' – ' + formatDateTime(draft.search.endDateTime)
        : shortDate(draft.search.startDate) + ' – ' + shortDate(draft.search.endDate)}</Text>
      <Muted>{draft.type === 'CAR' ? draft.offer.totalDays + ' days' : draft.offer.totalNights + ' nights • ' + draft.search.guests + ' guests'}</Muted>
      <Text style={styles.strong}>Total: {money(draft.offer.totalPrice)}</Text>
    </Card>
    <Muted>Sign-in and booking confirmation will be available in the next implementation step.</Muted>
    <Button label="Confirm reservation" disabled onPress={() => {}} />
  </Screen>;
}
