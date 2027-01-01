import { useLocalSearchParams } from 'expo-router';
import { ReservationDetail } from '@/features/carly/Reservations';

export default function ReservationDetailRoute() {
  const { type, id } = useLocalSearchParams<{ type?: string; id?: string }>();
  return <ReservationDetail type={type === 'car' || type === 'flat' ? type : undefined} id={typeof id === 'string' ? id : undefined} />;
}
