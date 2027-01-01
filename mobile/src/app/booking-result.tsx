import { useLocalSearchParams } from 'expo-router';
import { BookingResult } from '@/features/carly/Reservations';

export default function BookingResultRoute() {
  const { action, type, id } = useLocalSearchParams<{ action?: string; type?: string; id?: string }>();
  return <BookingResult cancellation={action === 'cancel'} type={type} id={id} />;
}
