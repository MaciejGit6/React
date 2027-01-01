import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { carDetails, flatDetails, searchCars, searchFlats, demoMode, cityCoordinates } from './catalog';
import { formatDateTime, money, rentalDays, shortDate, nights } from './dates';
import { useCarly } from './session';
import type { CarOffer, Flat, Page } from './types';
import { Button, Card, Chip, ErrorText, Field, Icon, Muted, Photo, Price, Row, Screen, TextLink, Title, palette, styles } from './ui';

function useOffers<T>(load: ((signal: AbortSignal) => Promise<Page<T>>) | null, dependencies: unknown[]) {
  const [page, setPage] = useState<Page<T> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!load) return;
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setPage(null);
    load(controller.signal).then((value) => {
      if (!controller.signal.aborted) setPage(value);
    }).catch((failure: unknown) => {
      if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'Something went wrong.');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
    // Load only when its search parameters change.
  }, [...dependencies, attempt]);
  return { page, loading, error, retry: () => setAttempt((value) => value + 1) };
}

function Paging({ page, onSelect }: { page: Page<unknown>; onSelect: (index: number) => void }) {
  if (page.totalPages < 2) return null;
  return <Row>
    <View style={{ flex: 1 }}><Button secondary label="Previous" disabled={page.page === 0} onPress={() => onSelect(page.page - 1)} /></View>
    <Text style={{ alignSelf: 'center', fontSize: 14, color: palette.ink }}>{page.page + 1} / {page.totalPages}</Text>
    <View style={{ flex: 1 }}><Button secondary label="Next" disabled={page.page + 1 >= page.totalPages} onPress={() => onSelect(page.page + 1)} /></View>
  </Row>;
}
function Loading({ loading, error, retry }: { loading: boolean; error: string; retry: () => void }) {
  if (loading) return <ActivityIndicator size="large" color={palette.accent} style={{ margin: 24 }} />;
  if (error) return <><ErrorText>{error}</ErrorText><Button label="Try again" secondary onPress={retry} /></>;
  return null;
}
function Empty({ flat, clear }: { flat?: boolean; clear: () => void }) {
  return <Card><Text style={styles.subtitle}>No {flat ? 'apartments' : 'cars'} available</Text>
    <Muted>Try different dates or change your filters.</Muted>
    <Button label="Change dates" onPress={() => router.dismissTo(flat ? '/apartments' : '/')} />
    <Button label="Clear filters" secondary onPress={clear} /></Card>;
}
export function CarsResults() {
  const { carSearch, setCarSearch, setDraft, bookingRevision } = useCarly();
  const [q, setQ] = useState(carSearch?.q ?? '');
  const [brand, setBrand] = useState(carSearch?.brand);
  const [seats, setSeats] = useState(carSearch?.seats);
  const [radius, setRadius] = useState(carSearch?.radiusKm);
  const [sort, setSort] = useState(carSearch?.sort ?? 'name,asc');
  const [pageNumber, setPageNumber] = useState(0);
  const coords = carSearch ? cityCoordinates(carSearch.city) : undefined;
  const params = carSearch ? { ...carSearch, q, brand, seats, lat: coords && radius ? coords.lat : undefined, lng: coords && radius ? coords.lng : undefined, radiusKm: coords ? radius : undefined, sort: sort === 'distanceKm,asc' && !radius ? 'name,asc' as const : sort, page: pageNumber } : null;
  const result = useOffers<CarOffer>(params ? (signal) => searchCars(params, signal) : null,
    [carSearch, q, brand, seats, radius, sort, pageNumber, bookingRevision]);
  if (!carSearch || !params) return <Screen><Title>Find your car</Title><Button label="Start a search" onPress={() => router.dismissTo('/')} /></Screen>;
  function choose(car: CarOffer) {
    if (!params) return;
    setCarSearch(params);
    setDraft({ type: 'CAR', offer: car, search: params });
    router.push('/cars/details');
  }
  function clear() { setQ(''); setBrand(undefined); setSeats(undefined); setRadius(undefined); setSort('name,asc'); setPageNumber(0); }
  return <Screen>
    <Title>Cars in {carSearch.city}</Title>
    <Muted>{formatDateTime(carSearch.startDateTime)} – {formatDateTime(carSearch.endDateTime)} • {rentalDays(carSearch.startDateTime, carSearch.endDateTime)} days</Muted>
    <Field icon={<Icon name="search" color={palette.muted} size={19} />} placeholder="Search by make or model" value={q} onChangeText={(text) => { setQ(text); setPageNumber(0); }} />
    <Row>
      <Chip selected={!!brand} label={brand ?? 'Any brand'} onPress={() => { const options = [undefined, 'Toyota', 'Volkswagen', 'Skoda']; setBrand(options[(options.indexOf(brand) + 1) % options.length]); setPageNumber(0); }} />
      <Chip selected={!!seats} label={seats ? seats + '+ seats' : 'Any seats'} onPress={() => { setSeats(seats === undefined ? 4 : seats === 4 ? 5 : seats === 5 ? 7 : undefined); setPageNumber(0); }} />
      {coords && <Chip selected={!!radius} label={radius ? radius + ' km' : 'Any distance'} onPress={() => { setRadius(radius === undefined ? 5 : radius === 5 ? 10 : radius === 10 ? 25 : undefined); if (radius === 25 && sort === 'distanceKm,asc') setSort('name,asc'); setPageNumber(0); }} />}
    </Row>
    <TextLink label={(result.page ? result.page.totalElements + ' cars available  •  ' : '') + 'Sort: ' + ({ 'name,asc': 'name', 'totalPrice,asc': 'lowest price', 'totalPrice,desc': 'highest price', 'distanceKm,asc': 'distance' }[sort])}
      onPress={() => { setSort(sort === 'name,asc' ? 'totalPrice,asc' : sort === 'totalPrice,asc' ? 'totalPrice,desc' : sort === 'totalPrice,desc' && radius && coords ? 'distanceKm,asc' : 'name,asc'); setPageNumber(0); }} />
    <Loading {...result} />
    {result.page?.content.map((car) => <Card key={car.id} onPress={() => choose(car)}>
      <Photo offerId={car.id} url={car.images[0]} />
      <Text style={styles.subtitle}>{car.name}</Text>
      <Muted>{car.transmission === 'MANUAL' ? 'Manual' : 'Automatic'} • {car.seats} seats • {car.fuelType.toLowerCase()}</Muted>
      <Muted>{car.distanceKm === undefined ? car.address : car.distanceKm + ' km from search location'}</Muted>
      <Price total={money(car.totalPrice)} unit={money(car.dailyPrice) + '/day'} />
    </Card>)}
    {result.page?.totalElements === 0 && <Empty clear={clear} />}
    {result.page && <Paging page={result.page} onSelect={setPageNumber} />}
    <Muted>No cars for these dates?</Muted>
    <Button label="Edit search" secondary onPress={() => router.dismissTo('/')} />
  </Screen>;
}

export function FlatsResults() {
  const { flatSearch, setFlatSearch, setDraft, bookingRevision } = useCarly();
  const [name, setName] = useState('');
  const [rooms, setRooms] = useState(flatSearch?.rooms);
  const [sort, setSort] = useState(flatSearch?.sort ?? 'pricePerNight,asc');
  const [pageNumber, setPageNumber] = useState(0);
  const params = flatSearch ? { ...flatSearch, rooms, sort, page: pageNumber } : null;
  const result = useOffers<Flat>(params ? (signal) => searchFlats(params, signal) : null, [flatSearch, rooms, sort, pageNumber, bookingRevision]);
  if (!flatSearch || !params) return <Screen><Title>Find your apartment</Title><Button label="Start a search" onPress={() => router.dismissTo('/apartments')} /></Screen>;
  function choose(flat: Flat) {
    if (!params) return;
    setFlatSearch(params);
    setDraft({ type: 'FLAT', offer: flat, search: params });
    router.push('/apartments/details');
  }
  const visible = result.page?.content.filter((flat) => (flat.name + ' ' + flat.address).toLowerCase().includes(name.toLowerCase().trim())) ?? [];
  function clear() { setName(''); setRooms(undefined); setPageNumber(0); }
  return <Screen>
    <Title>Apartments in {flatSearch.city}</Title>
    <Muted>{shortDate(flatSearch.startDate)} – {shortDate(flatSearch.endDate)} • {nights(flatSearch.startDate, flatSearch.endDate)} nights • {flatSearch.guests} guests</Muted>
    <Field icon={<Icon name="search" color={palette.muted} size={19} />} placeholder="Search by name or area" value={name} onChangeText={setName} />
    <Row>
      <Chip selected={!!rooms} label={rooms ? rooms + '+ bedroom' : 'Any rooms'} onPress={() => { setRooms(rooms === undefined ? 1 : rooms === 1 ? 2 : rooms === 2 ? 3 : undefined); setPageNumber(0); }} />
      <Chip label={flatSearch.guests + ' guests'} onPress={() => router.dismissTo('/apartments')} />
    </Row>
    <TextLink label={(result.page ? result.page.totalElements + ' apartments available  •  ' : '') + 'Sort: ' + (sort === 'pricePerNight,asc' ? 'lowest price' : 'highest price')}
      onPress={() => { setSort(sort === 'pricePerNight,asc' ? 'pricePerNight,desc' : 'pricePerNight,asc'); setPageNumber(0); }} />
    {name.trim() && !demoMode && <Muted>Name and area filter applies to the current page.</Muted>}
    <Loading {...result} />
    {visible.map((flat) => <Card key={flat.id} onPress={() => choose(flat)}>
      <Photo flat offerId={flat.id} url={flat.images[0]} />
      <Text style={styles.subtitle}>{flat.name}</Text>
      <Muted>{flat.rooms} bedroom{flat.rooms !== 1 ? 's' : ''} • {flat.maxGuests} guests</Muted>
      <Muted>{flat.address}</Muted>
      <Price total={money(flat.totalPrice)} unit={money(flat.pricePerNight) + '/night'} />
    </Card>)}
    {result.page && visible.length === 0 && <Empty flat clear={clear} />}
    {result.page && <Paging page={result.page} onSelect={setPageNumber} />}
    <Muted>No apartments for these dates?</Muted>
    <Button label="Edit search" secondary onPress={() => router.dismissTo('/apartments')} />
  </Screen>;
}

export function Details({ flat = false }: { flat?: boolean }) {
  const { draft, setDraft } = useCarly();
  const matching = draft && draft.type === (flat ? 'FLAT' : 'CAR') ? draft : null;
  const [offer, setOffer] = useState<CarOffer | Flat | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!matching) return;
    const controller = new AbortController();
    setOffer(null); setError('');
    const task = matching.type === 'CAR'
      ? carDetails(matching.offer.id, matching.search, controller.signal)
      : flatDetails(matching.offer.id, matching.search, controller.signal);
    task.then((value) => { if (!controller.signal.aborted) setOffer(value); })
      .catch((failure: unknown) => { if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'Could not load details.'); });
    return () => controller.abort();
  }, [matching, attempt]);
  const home = flat ? '/apartments' : '/';
  if (!matching) return <Screen><Title>{flat ? 'Apartment' : 'Car'} details</Title><Button label="Search offers" onPress={() => router.dismissTo(home)} /></Screen>;
  function continueBooking() {
    if (!matching || !offer) return;
    if (matching.type === 'CAR' && 'totalDays' in offer) setDraft({ ...matching, offer });
    else if (matching.type === 'FLAT' && 'totalNights' in offer) setDraft({ ...matching, offer });
    router.push(flat ? '/apartments/booking' : '/cars/booking');
  }
  return <Screen>
    <Title>{flat ? 'Apartment' : 'Car'} details</Title>
    <TextLink label={'‹  ' + (flat ? 'Apartments' : 'Cars') + ' in ' + matching.offer.city} onPress={() => router.dismissTo(flat ? '/apartments/results' : '/cars/results')} />
    <Loading loading={!offer && !error} error={error} retry={() => setAttempt((value) => value + 1)} />
    {offer && <>
      <Photo flat={flat} big offerId={offer.id} url={offer.images[0]} />
      <Text style={[styles.title, { marginTop: 8 }]}>{offer.name}</Text>
      <Muted>{'totalDays' in offer ? offer.transmission.toLowerCase() + ' • ' + offer.seats + ' seats' : offer.rooms + ' bedroom(s) • ' + offer.maxGuests + ' guests'}</Muted>
      <Text style={[styles.strong, { marginTop: 8 }]}>Included</Text>
      <Text style={styles.muted}>{offer.description}</Text>
      <Card><Muted>{flat ? 'Location' : 'Pick-up location'}</Muted><Text style={styles.body}>{offer.address}</Text></Card>
      <Card><Muted>{flat ? 'Stay dates' : 'Rental period'}</Muted><Text style={styles.body}>{matching.type === 'CAR' ? formatDateTime(matching.search.startDateTime) + ' – ' + formatDateTime(matching.search.endDateTime) : shortDate(matching.search.startDate) + ' – ' + shortDate(matching.search.endDate)}</Text></Card>
      <Card><Muted>{'totalDays' in offer ? money(offer.dailyPrice) + ' × ' + offer.totalDays + ' days' : money(offer.pricePerNight) + ' × ' + offer.totalNights + ' nights'}</Muted><Text style={styles.price}>{money(offer.totalPrice)}</Text><Muted>Total for selected period</Muted></Card>
      <Button label="Continue to booking" onPress={continueBooking} />
    </>}
  </Screen>;
}
