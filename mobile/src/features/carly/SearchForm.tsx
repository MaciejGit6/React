import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { carDateTime, dateString, nights, parseDate } from './dates';
import { DateTimeField } from './DateTimeField';
import { cityCoordinates, cities } from './catalog';
import { useCarly } from './session';
import { Button, Card, Chip, ErrorText, Field, Hero, Icon, Muted, Row, Screen, TextLink, Title, Wordmark, palette } from './ui';

export function SearchForm({ flat = false }: { flat?: boolean }) {
  const { carForm, setCarForm, flatForm, setFlatForm, setCarSearch, setFlatSearch } = useCarly();
  const values = flat ? flatForm : carForm;
  const [error, setError] = useState('');
  function setShared(key: 'city' | 'start' | 'end', value: string) {
    setError('');
    if (flat) setFlatForm((old) => ({ ...old, [key]: value }));
    else setCarForm((old) => ({ ...old, [key]: value }));
  }
  function setDate(key: 'start' | 'end', value: string) {
    setError('');
    if (key === 'end') {
      setShared(key, value);
      return;
    }
    const minEnd = parseDate(value);
    if (!minEnd) {
      setShared(key, value);
      return;
    }
    if (flat) minEnd.setDate(minEnd.getDate() + 1);
    const earliestEnd = dateString(minEnd);
    if (flat) {
      setFlatForm((old) => ({
        ...old, start: value,
        end: old.end < earliestEnd ? earliestEnd : old.end,
      }));
    } else {
      setCarForm((old) => {
        const startTime = carDateTime(value, old.pickupTime);
        const endTime = carDateTime(old.end, old.dropoffTime);
        const needsLaterEnd = old.end < earliestEnd || (startTime && endTime && Date.parse(endTime) <= Date.parse(startTime));
        if (!needsLaterEnd) return { ...old, start: value };
        const nextDay = parseDate(value)!;
        nextDay.setDate(nextDay.getDate() + 1);
        return { ...old, start: value, end: dateString(nextDay) };
      });
    }
  }
  const today = parseDate(dateString(new Date()))!;
  const endMinimum = parseDate(values.start) ?? new Date(today);
  if (dateString(endMinimum) < dateString(today)) endMinimum.setTime(today.getTime());
  if (flat) endMinimum.setDate(endMinimum.getDate() + 1);

  function search() {
    const city = values.city.trim();
    if (!city) return setError('Enter a city.');
    if (!parseDate(values.start) || !parseDate(values.end)) return setError('Enter valid dates in YYYY-MM-DD format.');
    if (values.start < dateString(new Date())) return setError('Choose a date today or later.');
    const coords = cityCoordinates(city);
    if (flat) {
      const guests = Number(flatForm.guests);
      if (nights(values.start, values.end) < 1) return setError('Check-out must be after check-in.');
      if (!Number.isInteger(guests) || guests < 1) return setError('Enter at least one guest.');
      setFlatSearch({ city, startDate: values.start, endDate: values.end, guests, page: 0, size: 20 });
      router.push('/apartments/results');
    } else {
      const startDateTime = carDateTime(values.start, carForm.pickupTime);
      const endDateTime = carDateTime(values.end, carForm.dropoffTime);
      if (!startDateTime || !endDateTime) return setError('Enter valid times in HH:MM format.');
      if (Date.parse(startDateTime) < Date.now()) return setError('Pick-up cannot be in the past.');
      if (Date.parse(endDateTime) <= Date.parse(startDateTime)) return setError('Drop-off must be after pick-up.');
      setCarSearch({ city, startDateTime, endDateTime, ...(coords ? { ...coords, radiusKm: 10 } : {}), page: 0, size: 20, sort: 'name,asc' });
      router.push('/cars/results');
    }
  }
  return <Screen>
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Wordmark />
      <TextLink label="My reservations" onPress={() => router.push('/reservations')} />
    </View>
    <Hero flat={flat} />
    <Title large>{flat ? 'Find your apartment' : 'Find your car'}</Title>
    <Card>
      <Field label={flat ? 'Destination' : 'Pick-up location'} placeholder="Warsaw" value={values.city} onChangeText={(value) => setShared('city', value)} icon={<Icon name="location" color={palette.muted} size={19} />} />
      <Row>{cities.map((city) => <Chip key={city} label={city} selected={values.city.trim().toLowerCase() === city.toLowerCase()} onPress={() => setShared('city', city)} />)}</Row>
      <Row>
        <DateTimeField mode="date" label={flat ? 'Check-in' : 'Pick-up'} value={values.start} onChange={(value) => setDate('start', value)} minimumDate={today} />
        <DateTimeField mode="date" label={flat ? 'Check-out' : 'Drop-off'} value={values.end} onChange={(value) => setDate('end', value)} minimumDate={endMinimum} />
      </Row>
      {!flat && <Row>
        <DateTimeField mode="time" label="Pick-up time" value={carForm.pickupTime} onChange={(pickupTime) => { setError(''); setCarForm((previous) => ({ ...previous, pickupTime })); }} />
        <DateTimeField mode="time" label="Drop-off time" value={carForm.dropoffTime} onChange={(dropoffTime) => { setError(''); setCarForm((previous) => ({ ...previous, dropoffTime })); }} />
      </Row>}
      {flat && <Field label="Guests" value={flatForm.guests} onChangeText={(guests) => setFlatForm((previous) => ({ ...previous, guests }))} keyboardType="number-pad" icon={<Icon name="guests" color={palette.muted} size={19} />} />}
      {error ? <ErrorText>{error}</ErrorText> : null}
      <View style={{ marginTop: 5 }}><Button icon="search" label={flat ? 'Search apartments' : 'Search cars'} onPress={search} /></View>
    </Card>
    <Muted>Only {flat ? 'apartments' : 'cars'} available for your selected dates will appear.</Muted>
  </Screen>;
}
