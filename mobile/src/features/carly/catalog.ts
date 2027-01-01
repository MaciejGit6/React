import { dateString, nights, rentalDays } from './dates';
import { isCarBooked, isFlatBooked } from './demoStore';
import type { CarOffer, CarSearch, Flat, FlatSearch, Page } from './types';

const locations: Record<string, { lat: number; lng: number }> = {
  Warsaw: { lat: 52.2297, lng: 21.0122 },
  Krakow: { lat: 50.0647, lng: 19.945 },
  Katowice: { lat: 50.2649, lng: 19.0238 },
};
export const cities = Object.keys(locations);
export function cityCoordinates(city: string) {
  const name = cities.find((item) => item.toLowerCase() === city.trim().toLowerCase());
  return name ? locations[name] : undefined;
}

const carBase = {
  city: 'Warsaw', latitude: 52.2297, longitude: 21.0122,
  seats: 5, transmission: 'AUTOMATIC' as const, fuelType: 'PETROL' as const,
  currency: 'EUR' as const, images: [] as string[],
};
const cars: Omit<CarOffer, 'totalDays' | 'totalPrice' | 'distanceKm'>[] = [
  { ...carBase, id: '1', name: 'Toyota Corolla', brand: 'Toyota', model: 'Corolla', dailyPrice: 34,
    address: 'Warsaw Chopin Airport', latitude: 52.1731, longitude: 20.9682, description: 'Compact car. Air conditioning, unlimited mileage and space for 2 bags.' },
  { ...carBase, id: '2', name: 'Volkswagen Golf', brand: 'Volkswagen', model: 'Golf', dailyPrice: 42,
    address: 'Warsaw Central Station', latitude: 52.225, longitude: 21.003, description: 'Compact car. Air conditioning and unlimited mileage.' },
  { ...carBase, id: '3', name: 'Skoda Octavia', brand: 'Skoda', model: 'Octavia', dailyPrice: 48, transmission: 'MANUAL',
    city: 'Krakow', address: 'Krakow Main Station', latitude: 50.068, longitude: 19.947, description: 'Spacious car with room for luggage.' },
];

const flats: Omit<Flat, 'totalNights' | 'totalPrice' | 'distanceKm'>[] = [
  { id: '101', name: 'Old Town Apartment', description: 'Entire apartment. Kitchen, Wi-Fi, washing machine, bed linen and towels.',
    city: 'Warsaw', address: 'Warsaw Old Town', latitude: 52.249, longitude: 21.012, images: [], rooms: 1, bathrooms: 1, floor: 2, maxGuests: 2, pricePerNight: 80, currency: 'EUR' },
  { id: '102', name: 'Riverside Apartment', description: 'Entire apartment. Kitchen, Wi-Fi and a comfortable living area.',
    city: 'Warsaw', address: 'Powiśle, Warsaw', latitude: 52.235, longitude: 21.037, images: [], rooms: 2, bathrooms: 1, floor: 3, maxGuests: 4, pricePerNight: 100, currency: 'EUR' },
  { id: '103', name: 'Old Town Studio', description: 'Entire studio apartment with a kitchen.',
    city: 'Krakow', address: 'Krakow Old Town', latitude: 50.061, longitude: 19.938, images: [], rooms: 1, bathrooms: 1, floor: 1, maxGuests: 2, pricePerNight: 65, currency: 'EUR' },
];

export const demoMode = !process.env.EXPO_PUBLIC_API_URL?.trim();
export const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}

async function request<T>(path: string, params: object, signal?: AbortSignal): Promise<T> {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') query.append(key, String(value));
  });
  const result = await fetch(`${apiUrl}${path}?${query}`, { signal });
  if (!result.ok) {
    const error = await result.json().catch(() => null);
    throw new ApiError(result.status, error?.code ?? 'HTTP_ERROR', error?.message ?? 'Could not load offers.');
  }
  return result.json() as Promise<T>;
}

function distance(lat: number, lng: number, otherLat: number, otherLng: number) {
  const radians = (value: number) => value * Math.PI / 180;
  const a = Math.sin(radians(otherLat - lat) / 2) ** 2
    + Math.cos(radians(lat)) * Math.cos(radians(otherLat)) * Math.sin(radians(otherLng - lng) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function withDistance<T extends { latitude: number; longitude: number }>(item: T, params: { lat?: number; lng?: number }): T & { distanceKm?: number } {
  return { ...item, distanceKm: params.lat !== undefined && params.lng !== undefined
    ? Math.round(distance(params.lat, params.lng, item.latitude, item.longitude) * 10) / 10 : undefined };
}

function paginate<T>(items: T[], page = 0, size = 20): Page<T> {
  return { content: items.slice(page * size, (page + 1) * size), page, size, totalElements: items.length, totalPages: Math.ceil(items.length / size) };
}
const sameCity = (city: string, value: string) => city.toLowerCase() === value.trim().toLowerCase();
function carOffers(params: CarSearch): CarOffer[] {
  const totalDays = rentalDays(params.startDateTime, params.endDateTime);
  if (!Number.isFinite(totalDays) || totalDays < 1 || Date.parse(params.startDateTime) < Date.now()) return [];
  const text = params.q?.toLowerCase().trim() ?? '';
  const items = cars.filter((car) => sameCity(car.city, params.city)
    && (!text || `${car.name} ${car.brand} ${car.model}`.toLowerCase().includes(text))
    && (!params.brand || car.brand === params.brand) && (!params.seats || car.seats >= params.seats)
    && !isCarBooked(car.id, params.startDateTime, params.endDateTime))
    .map((car) => ({ ...withDistance(car, params), totalDays, totalPrice: car.dailyPrice * totalDays }))
    .filter((car) => params.radiusKm === undefined || (car.distanceKm !== undefined && car.distanceKm <= params.radiusKm));
  return items.sort((a, b) => {
    if (params.sort === 'totalPrice,asc') return a.totalPrice - b.totalPrice;
    if (params.sort === 'totalPrice,desc') return b.totalPrice - a.totalPrice;
    if (params.sort === 'distanceKm,asc') return (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity);
    return a.name.localeCompare(b.name);
  });
}

function flatOffers(params: FlatSearch): Flat[] {
  const totalNights = nights(params.startDate, params.endDate);
  if (!Number.isFinite(totalNights) || totalNights < 1 || params.startDate < dateString(new Date())) return [];
  return flats.filter((flat) => sameCity(flat.city, params.city) && flat.maxGuests >= params.guests
    && (!params.rooms || flat.rooms >= params.rooms)
    && !isFlatBooked(flat.id, params.startDate, params.endDate))
    .map((flat) => ({ ...withDistance(flat, params), totalNights, totalPrice: flat.pricePerNight * totalNights }))
    .filter((flat) => params.radiusKm === undefined || (flat.distanceKm !== undefined && flat.distanceKm <= params.radiusKm))
    .sort((a, b) => params.sort === 'pricePerNight,desc' ? b.pricePerNight - a.pricePerNight : a.pricePerNight - b.pricePerNight);
}

export async function searchCars(params: CarSearch, signal?: AbortSignal): Promise<Page<CarOffer>> {
  return demoMode ? paginate(carOffers(params), params.page, params.size) : request('/api/cars/search', params, signal);
}

export async function searchFlats(params: FlatSearch, signal?: AbortSignal): Promise<Page<Flat>> {
  return demoMode ? paginate(flatOffers(params), params.page, params.size) : request('/api/flats/search', params, signal);
}

export async function carDetails(id: string, params: CarSearch, signal?: AbortSignal): Promise<CarOffer> {
  if (!demoMode) return request('/api/cars/' + encodeURIComponent(id), {
    startDateTime: params.startDateTime, endDateTime: params.endDateTime,
  }, signal);
  const selected = carOffers(params).find((car) => car.id === id);
  if (!selected) throw new ApiError(409, 'BOOKING_CONFLICT', 'Car is not available for the selected dates.');
  return selected;
}

export async function flatDetails(id: string, params: FlatSearch, signal?: AbortSignal): Promise<Flat> {
  if (!demoMode) return request('/api/flats/' + encodeURIComponent(id), { startDate: params.startDate, endDate: params.endDate }, signal);
  const selected = flatOffers(params).find((flat) => flat.id === id);
  if (!selected) throw new ApiError(409, 'BOOKING_CONFLICT', 'Apartment is not available for the selected dates.');
  return selected;
}

export function imageUrl(url: string) {
  if (/^https?:\/\//i.test(url)) return url;
  return apiUrl ? apiUrl + '/' + url.replace(/^\/+/, '') : url;
}
