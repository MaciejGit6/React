import { createContext, useContext, useState, type PropsWithChildren } from 'react';
import { defaultDates } from './dates';
import type { CarSearch, FlatSearch, CarOffer, Flat } from './types';

export type CarForm = { city: string; start: string; end: string; pickupTime: string; dropoffTime: string };
export type FlatForm = { city: string; start: string; end: string; guests: string };
type Draft = { type: 'CAR'; offer: CarOffer; search: CarSearch } | { type: 'FLAT'; offer: Flat; search: FlatSearch };
function useSessionState() {
  const [carForm, setCarForm] = useState<CarForm>(() => ({ city: 'Warsaw', ...defaultDates(), pickupTime: '10:00', dropoffTime: '10:00' }));
  const [flatForm, setFlatForm] = useState<FlatForm>(() => ({ city: 'Warsaw', ...defaultDates(), guests: '2' }));
  const [carSearch, setCarSearch] = useState<CarSearch | null>(null);
  const [flatSearch, setFlatSearch] = useState<FlatSearch | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  return { carForm, setCarForm, flatForm, setFlatForm, carSearch, setCarSearch, flatSearch, setFlatSearch, draft, setDraft };
}
const CarlyContext = createContext<ReturnType<typeof useSessionState> | null>(null);
export function CarlyProvider({ children }: PropsWithChildren) {
  const session = useSessionState();
  return <CarlyContext.Provider value={session}>{children}</CarlyContext.Provider>;
}
export function useCarly() {
  const value = useContext(CarlyContext);
  if (!value) throw new Error('CarlyProvider is missing');
  return value;
}
