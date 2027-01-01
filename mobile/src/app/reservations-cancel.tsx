import { useLocalSearchParams } from 'expo-router';
import { ReservationDetail } from '@/features/carly/Reservations';

export default function ReservationCancelRoute() {
  const { type, id } = useLocalSearchParams<{ type?: string; id?: string }>();
  return <ReservationDetail cancellation type={type === 'car' || type === 'flat' ? type : undefined} id={typeof id === 'string' ? id : undefined} />;
}
