import { Reservations } from '@/features/carly/Reservations';
import { SwipeTabs } from '@/features/carly/SwipeTabs';

export default function ReservationsRoute() {
  return <SwipeTabs path="/reservations"><Reservations /></SwipeTabs>;
}
