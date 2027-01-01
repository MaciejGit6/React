import { ApiError, apiUrl, carDetails, demoMode, flatDetails } from './catalog';
import { dateString, parseDate } from './dates';
import { demoBookings, isCarBooked, isFlatBooked } from './demoStore';
import type { BookingType, CarBooking, Draft, FlatBookingLocal, MyBooking, Page, Session, UserSummary } from './types';

export const demoCredentials = { email: 'demo@carly.example', password: 'CarlyDemo123!' };
const demoUsers: UserSummary[] = [
  { id: '1', firstName: 'Demo', lastName: 'Customer', email: demoCredentials.email, active: true, role: 'CUSTOMER' },
  { id: '2', firstName: 'Second', lastName: 'Customer', email: 'guest@carly.example', active: true, role: 'CUSTOMER' },
];
const demoTokens = new Map<string, Session>();
const demoRefs = new Map<string, { signature: string; booking: MyBooking }>();
const pendingRefs = new Map<string, string>();
const pendingBookingKeys = new Map<string, string>();
let sequence = 0;

// Booking references are non-secret idempotency identifiers, not credentials.
function uuid() {
  if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const n = Math.floor(Math.random() * 16);
    return (c === 'x' ? n : (n & 3) | 8).toString(16);
  });
}

async function request<T>(path: string, method: 'GET' | 'POST', session?: Session, body?: object, signal?: AbortSignal): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (session) {
    if (Date.parse(session.expiresAt) <= Date.now()) throw new ApiError(401, 'SESSION_EXPIRED', 'Your session expired. Please sign in again.');
    headers.Authorization = 'Bearer ' + session.token;
  }
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(apiUrl + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal });
  if (!response.ok) {
    const failure = await response.json().catch(() => null);
    throw new ApiError(response.status, failure?.code ?? 'HTTP_ERROR', failure?.message ?? 'The request could not be completed.');
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
function verifyDemo(session: Session) {
  const saved = demoTokens.get(session.token);
  if (!saved || Date.parse(saved.expiresAt) <= Date.now()) throw new ApiError(401, 'SESSION_EXPIRED', 'Please sign in again.');
  return saved.user;
}
export function isUnauthorized(error: unknown) {
  return error instanceof ApiError && error.status === 401;
}
export function errorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message;
  return 'Could not complete the request. Check your connection and try again.';
}
export async function signIn(email: string, password: string): Promise<Session> {
  let session: Session;
  if (demoMode) {
    const user = demoUsers.find((item) => item.email === email.trim().toLowerCase());
    if (!user || password !== demoCredentials.password) throw new ApiError(401, 'INVALID_CREDENTIALS', 'Incorrect email or password.');
    session = { token: 'demo-' + uuid(), expiresAt: new Date(Date.now() + 86400000).toISOString(), user };
    demoTokens.set(session.token, session);
  } else {
    session = await request('/api/auth/login', 'POST', undefined, { email: email.trim(), password });
  }
  if (session.user.role !== 'CUSTOMER' || !session.user.active) {
    throw new ApiError(403, 'FORBIDDEN', 'Use an active customer account.');
  }
  return session;
}
export async function signOut(session: Session) {
  if (demoMode) { demoTokens.delete(session.token); return; }
  await request<void>('/api/auth/logout', 'POST', session);
}
export function bookingType(booking: MyBooking): BookingType {
  return booking.type === 'CAR' ? 'car' : 'flat';
}
export function bookingStatus(booking: MyBooking) {
  if (booking.status !== 'CONFIRMED') return booking.status;
  const ended = booking.type === 'CAR'
    ? Date.parse(booking.endDateTime) <= Date.now()
    : booking.endDate <= dateString(new Date());
  return ended ? 'COMPLETED' : 'CONFIRMED';
}
export function canCancel(booking: MyBooking) {
  if (booking.status !== 'CONFIRMED') return false;
  return booking.type === 'CAR'
    ? Date.parse(booking.startDateTime) > Date.now()
    // Flatly decides eligibility; do not infer its cancellation policy.
    : booking.statusVerified && booking.endDate > dateString(new Date());
}

function payload(draft: Draft) {
  return draft.type === 'CAR'
    ? { carId: draft.offer.id, startDateTime: draft.search.startDateTime, endDateTime: draft.search.endDateTime }
    : { flatId: draft.offer.id, startDate: draft.search.startDate, endDate: draft.search.endDate, guestsCount: draft.search.guests };
}
export async function createBooking(session: Session, draft: Draft): Promise<MyBooking> {
  const data = payload(draft);
  const signature = JSON.stringify(data);
  const key = session.user.id + ':' + draft.type + ':' + signature;
  const requestRef = pendingRefs.get(key) ?? uuid();
  pendingRefs.set(key, requestRef);
  // Keep the reference after ambiguous failures, even if the user reselects an offer.
  try {
    let result: MyBooking;
    if (!demoMode) {
      result = await request<MyBooking>(draft.type === 'CAR' ? '/api/bookings/cars' : '/api/bookings/flats',
        'POST', session, { ...data, requestRef });
    } else {
      const user = verifyDemo(session);
      const refKey = user.id + ':' + requestRef;
      const previous = demoRefs.get(refKey);
      if (previous) return previous.booking;
      const base = {
        id: String(++sequence), userId: user.id, itemName: draft.offer.name, city: draft.offer.city,
        address: draft.offer.address, currency: 'EUR' as const, sourceSystem: 'CARLY' as const,
        customer: { firstName: user.firstName, lastName: user.lastName, email: user.email, phone: user.phone },
        createdAt: new Date().toISOString(), status: 'CONFIRMED' as const,
      };
      if (draft.type === 'CAR') {
        const { startDateTime, endDateTime } = draft.search;
        const offer = await carDetails(draft.offer.id, draft.search);
        const duplicate = demoRefs.get(refKey);
        if (duplicate) return duplicate.booking;
        if (isCarBooked(offer.id, startDateTime, endDateTime)) throw new ApiError(409, 'BOOKING_CONFLICT', 'Car is no longer available.');
        result = { ...base, type: 'CAR', carId: offer.id, startDateTime, endDateTime,
          totalDays: offer.totalDays, dailyPrice: offer.dailyPrice, totalPrice: offer.totalPrice } satisfies CarBooking;
      } else {
        const { startDate, endDate, guests } = draft.search;
        const offer = await flatDetails(draft.offer.id, draft.search);
        const duplicate = demoRefs.get(refKey);
        if (duplicate) return duplicate.booking;
        if (isFlatBooked(offer.id, startDate, endDate)) throw new ApiError(409, 'BOOKING_CONFLICT', 'Apartment is no longer available.');
        result = { ...base, type: 'FLAT', provider: 'FLATLY', statusVerified: true, flatId: offer.id,
          startDate, endDate, guestsCount: guests, totalNights: offer.totalNights, totalPrice: offer.totalPrice } satisfies FlatBookingLocal;
      }
      demoBookings.unshift(result);
      demoRefs.set(refKey, { signature, booking: result });
    }
    // A PENDING flat is still the same logical attempt; retain its reference.
    if (result.status !== 'PENDING') pendingRefs.delete(key);
    else pendingBookingKeys.set(result.userId + ':' + result.type + ':' + result.id, key);
    return result;
  } catch (failure) {
    // Definitive validation and availability errors permit a new attempt.
    // Unknown server/network errors must preserve the original identifier.
    if (failure instanceof ApiError && [400, 404].includes(failure.status)) pendingRefs.delete(key);
    throw failure;
  }
}
function ownBooking(session: Session, type: BookingType, id: string) {
  const user = verifyDemo(session);
  const booking = demoBookings.find((item) => item.userId === user.id && bookingType(item) === type && item.id === id);
  if (!booking) throw new ApiError(404, 'NOT_FOUND', 'Reservation not found.');
  return booking;
}
function resolvePending(booking: MyBooking) {
  if (booking.status === 'PENDING' || (booking.type === 'FLAT' && !booking.statusVerified)) return;
  const id = booking.userId + ':' + booking.type + ':' + booking.id;
  const key = pendingBookingKeys.get(id);
  if (key) {
    pendingRefs.delete(key);
    pendingBookingKeys.delete(id);
  }
}
export async function listBookings(session: Session, page = 0, signal?: AbortSignal): Promise<Page<MyBooking>> {
  if (!demoMode) {
    const result = await request<Page<MyBooking>>('/api/me/bookings?page=' + page + '&size=20', 'GET', session, undefined, signal);
    result.content.forEach(resolvePending);
    return result;
  }
  const user = verifyDemo(session);
  const items = demoBookings.filter((item) => item.userId === user.id);
  return { content: items.slice(page * 20, page * 20 + 20), page, size: 20, totalElements: items.length, totalPages: Math.ceil(items.length / 20) };
}
export async function getBooking(session: Session, type: BookingType, id: string, signal?: AbortSignal): Promise<MyBooking> {
  if (!demoMode) {
    const result = await request<MyBooking>('/api/me/bookings/' + type + '/' + encodeURIComponent(id), 'GET', session, undefined, signal);
    resolvePending(result);
    return result;
  }
  return ownBooking(session, type, id);
}
export async function cancelBooking(session: Session, type: BookingType, id: string): Promise<MyBooking> {
  if (!demoMode) {
    const result = await request<MyBooking>('/api/me/bookings/' + type + '/' + encodeURIComponent(id) + '/cancel', 'POST', session, {});
    resolvePending(result);
    return result;
  }
  const booking = ownBooking(session, type, id);
  if (booking.status === 'CANCELLED') return booking;
  if (!canCancel(booking)) throw new ApiError(409, 'CANCELLATION_NOT_ALLOWED', 'This reservation cannot be cancelled.');
  const result: MyBooking = { ...booking, status: 'CANCELLED', cancelledAt: new Date().toISOString(), cancelledBy: session.user.id };
  demoBookings[demoBookings.indexOf(booking)] = result;
  for (const entry of demoRefs.values()) if (entry.booking.id === id && entry.booking.type === booking.type) entry.booking = result;
  return result;
}

export function stayDates(booking: CarBooking) {
  // The demo destinations use Poland's local calendar dates, independently of the phone's zone.
  const formatter = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit' });
  const localDate = (value: string) => {
    const parts = formatter.formatToParts(new Date(value));
    return ['year', 'month', 'day'].map((type) => parts.find((part) => part.type === type)?.value).join('-');
  };
  const start = localDate(booking.startDateTime);
  let end = localDate(booking.endDateTime);
  if (end <= start) {
    const next = parseDate(start)!;
    next.setDate(next.getDate() + 1);
    end = dateString(next);
  }
  return { start, end };
}
