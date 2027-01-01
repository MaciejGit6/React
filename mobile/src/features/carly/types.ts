export type Page<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type CarOffer = {
  id: string;
  name: string;
  brand: string;
  model: string;
  seats: number;
  transmission: 'MANUAL' | 'AUTOMATIC';
  fuelType: 'PETROL' | 'DIESEL' | 'HYBRID' | 'ELECTRIC';
  description: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  dailyPrice: number;
  currency: 'EUR';
  images: string[];
  totalDays: number;
  totalPrice: number;
  distanceKm?: number;
};

export type Flat = {
  id: string;
  name: string;
  description: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  distanceKm?: number;
  images: string[];
  rooms: number;
  bathrooms: number;
  floor: number;
  maxGuests: number;
  pricePerNight: number;
  totalNights: number;
  totalPrice: number;
  currency: 'EUR';
};

export type CarSearch = {
  city: string;
  startDateTime: string;
  endDateTime: string;
  q?: string;
  brand?: string;
  seats?: number;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  sort?: 'name,asc' | 'totalPrice,asc' | 'totalPrice,desc' | 'distanceKm,asc';
  page?: number;
  size?: number;
};

export type FlatSearch = {
  city: string;
  startDate: string;
  endDate: string;
  guests: number;
  rooms?: number;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  page?: number;
  size?: number;
  sort?: 'pricePerNight,asc' | 'pricePerNight,desc';
};

export type UserSummary = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: 'CUSTOMER' | 'ADMIN' | 'PARTNER';
  active: boolean;
};

export type Session = { token: string; expiresAt: string; user: UserSummary };

export type Customer = { firstName: string; lastName: string; email: string; phone?: string };
type BookingBase = {
  id: string;
  itemName: string;
  city: string;
  address: string;
  currency: 'EUR';
  userId: string;
  customer: Customer;
  createdAt: string;
  cancelledAt?: string;
  cancelledBy?: string;
};
export type CarBooking = BookingBase & {
  type: 'CAR';
  carId: string;
  startDateTime: string;
  endDateTime: string;
  totalDays: number;
  dailyPrice: number;
  totalPrice: number;
  status: 'CONFIRMED' | 'CANCELLED';
  sourceSystem: 'CARLY' | 'PARKLY';
  externalCustomerId?: string;
};
export type FlatBookingLocal = BookingBase & {
  type: 'FLAT';
  flatId: string;
  externalBookingId?: string;
  startDate: string;
  endDate: string;
  guestsCount: number;
  totalNights: number;
  totalPrice?: number;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'FAILED';
  statusVerified: boolean;
  sourceSystem: 'CARLY';
  provider: 'FLATLY';
};
export type MyBooking = CarBooking | FlatBookingLocal;
export type BookingType = 'car' | 'flat';
export type Draft = { type: 'CAR'; offer: CarOffer; search: CarSearch }
  | { type: 'FLAT'; offer: Flat; search: FlatSearch };
