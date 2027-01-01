import type { MyBooking } from './types';

// In-memory data for the standalone demo only. A real backend owns bookings and sessions.
export const demoBookings: MyBooking[] = [];

export function isCarBooked(id: string, start: string, end: string) {
  return demoBookings.some((booking) => booking.type === 'CAR' && booking.carId === id
    && booking.status === 'CONFIRMED'
    && Date.parse(booking.startDateTime) < Date.parse(end)
    && Date.parse(booking.endDateTime) > Date.parse(start));
}

export function isFlatBooked(id: string, start: string, end: string) {
  return demoBookings.some((booking) => booking.type === 'FLAT' && booking.flatId === id
    && booking.status === 'CONFIRMED' && booking.startDate < end && booking.endDate > start);
}
