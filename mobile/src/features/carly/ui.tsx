import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import type { PropsWithChildren, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { imageUrl, demoMode } from './catalog';
import { palette } from './theme';

export { palette } from './theme';

const symbols = {
  home: { ios: 'house', android: 'home', web: 'home' },
  apartments: { ios: 'building.2', android: 'apartment', web: 'apartment' },
  reservations: { ios: 'calendar.badge.checkmark', android: 'event_available', web: 'event_available' },
  location: { ios: 'mappin', android: 'location_on', web: 'location_on' },
  calendar: { ios: 'calendar', android: 'calendar_today', web: 'calendar_today' },
  clock: { ios: 'clock', android: 'schedule', web: 'schedule' },
  car: { ios: 'car', android: 'directions_car', web: 'directions_car' },
  guests: { ios: 'person.2', android: 'group', web: 'group' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  arrow: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  check: { ios: 'checkmark.circle', android: 'check_circle', web: 'check_circle' },
  cancel: { ios: 'xmark.circle', android: 'cancel', web: 'cancel' },
  info: { ios: 'info.circle', android: 'info', web: 'info' },
} as const;

export function Icon({ name, color = palette.ink, size = 22 }: { name: keyof typeof symbols; color?: string; size?: number }) {
  return <SymbolView name={symbols[name]} tintColor={color} size={size} accessible={false} />;
}

export function Screen({ children }: PropsWithChildren) {
  return <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">{children}</ScrollView>;
}
export function Title({ children, large = false }: PropsWithChildren<{ large?: boolean }>) {
  return <Text accessibilityRole="header" style={[styles.title, large && styles.large]}>{children}</Text>;
}
export function Wordmark() {
  return <Text accessibilityLabel="Carly" style={styles.wordmark}>carly<Text style={{ color: palette.accent }}>.</Text></Text>;
}
export function Muted({ children }: PropsWithChildren) {
  return <Text style={styles.muted}>{children}</Text>;
}
export function Button({ label, onPress, secondary = false, disabled = false, icon }: { label: string; onPress: () => void; secondary?: boolean; disabled?: boolean; icon?: keyof typeof symbols }) {
  return <Pressable accessibilityRole="button" disabled={disabled} accessibilityState={{ disabled }} onPress={onPress}
    style={({ pressed }) => [styles.button, secondary && styles.secondary, disabled && { opacity: 0.48 }, pressed && { opacity: 0.8 }]}>
    {icon && <Icon name={icon} color={secondary ? palette.ink : palette.white} size={21} />}
    <Text style={[styles.buttonText, secondary && { color: palette.ink }]}>{label}</Text>
  </Pressable>;
}
export function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={styles.link}><Text style={styles.linkText}>{label}</Text></Pressable>;
}
export function Field({ label, icon, ...props }: TextInputProps & { label?: string; icon?: ReactNode }) {
  return <View style={styles.field}>
    {label && <Text style={styles.label}>{label}</Text>}
    <View style={styles.inputWrap}>
      <TextInput autoCorrect={false} placeholderTextColor={palette.muted} accessibilityLabel={label ?? props.accessibilityLabel ?? props.placeholder} {...props} style={[styles.input, props.style]} />
      {icon && <View pointerEvents="none" style={styles.fieldIcon}>{icon}</View>}
    </View>
  </View>;
}
export function CalendarIcon() {
  return <Icon name="calendar" color={palette.muted} size={19} />;
}

const demoCarPhotos: Record<string, number> = {
  '1': require('../../../assets/images/carly/toyota-corolla.jpg'),
  '2': require('../../../assets/images/carly/volkswagen-golf.jpg'),
  '3': require('../../../assets/images/carly/skoda-octavia.jpg'),
};
const demoFlatPhotos: Record<string, number> = {
  '101': require('../../../assets/images/carly/old-town-apartment.jpg'),
  '102': require('../../../assets/images/carly/riverside-apartment.jpg'),
  '103': require('../../../assets/images/carly/old-town-studio.jpg'),
};
export function Hero({ flat = false }: { flat?: boolean }) {
  return <Image source={flat ? require('../../../assets/images/carly/stay-hero.jpg') : require('../../../assets/images/carly/road-hero.jpg')}
    style={styles.hero} contentFit="cover" contentPosition="center" accessibilityIgnoresInvertColors accessible={false} />;
}
export function Photo({ url, flat, big = false, offerId, compact = false }: { url?: string; flat?: boolean; big?: boolean; offerId?: string; compact?: boolean }) {
  const local = demoMode && offerId ? (flat ? demoFlatPhotos : demoCarPhotos)[offerId] : undefined;
  const source = url ? { uri: imageUrl(url) } : local;
  const photoStyle = [styles.photo, big && styles.photoBig, compact && styles.photoCompact];
  return source ? <Image source={source} style={photoStyle} contentFit="cover" accessibilityIgnoresInvertColors
      accessibilityLabel={flat ? 'Apartment photo' : 'Vehicle photo'} />
    : <View style={[...photoStyle, styles.emptyPhoto]}><Icon name={flat ? 'apartments' : 'car'} size={34} color={palette.muted} /><Muted>No photo available</Muted></View>;
}
export function Card({ children, onPress }: PropsWithChildren<{ onPress?: () => void }>) {
  return onPress ? <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.8 }]}>{children}</Pressable>
    : <View style={styles.card}>{children}</View>;
}
export function ErrorText({ children }: PropsWithChildren) {
  return <Text accessibilityRole="alert" style={styles.error}>{children}</Text>;
}
export function Chip({ label, onPress, selected = false }: { label: string; onPress: () => void; selected?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress} style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && { opacity: 0.75 }]}><Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>{label}</Text></Pressable>;
}
export function Row({ children }: PropsWithChildren) {
  return <View style={styles.row}>{children}</View>;
}
export function Price({ total, unit }: { total: string; unit?: string }) {
  return <View style={styles.priceRow}>
    <View style={{ flex: 1 }}>
      <Text style={styles.price}>{total}</Text>
      <Muted>{unit ? 'total · ' + unit : 'Total price'}</Muted>
    </View>
    <Icon name="arrow" color={palette.accent} size={23} />
  </View>;
}
export function StatusPill({ label, tone }: { label: string; tone: 'success' | 'warning' | 'danger' | 'neutral' }) {
  const colors = {
    success: [palette.successBg, palette.success],
    warning: [palette.warningBg, palette.warning],
    danger: [palette.dangerBg, palette.danger],
    neutral: [palette.grey, palette.muted],
  }[tone];
  return <View style={[styles.statusPill, { backgroundColor: colors[0] }]}><Text style={[styles.statusText, { color: colors[1] }]}>{label}</Text></View>;
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 28, gap: 14, width: '100%', maxWidth: 620, alignSelf: 'center' },
  wordmark: { color: palette.ink, fontSize: 33, fontWeight: '900', letterSpacing: -2, lineHeight: 40 },
  title: { color: palette.ink, fontSize: 27, fontWeight: '700', lineHeight: 34, letterSpacing: -0.6 },
  large: { fontSize: 31, lineHeight: 39, letterSpacing: -0.9 },
  muted: { color: palette.muted, fontSize: 14, lineHeight: 20 },
  body: { color: palette.ink, fontSize: 16, lineHeight: 23 },
  subtitle: { color: palette.ink, fontSize: 19, fontWeight: '700', lineHeight: 25, letterSpacing: -0.25 },
  strong: { color: palette.ink, fontSize: 15, fontWeight: '600', lineHeight: 21 },
  button: { minHeight: 52, borderRadius: 10, flexDirection: 'row', gap: 8, justifyContent: 'center', alignItems: 'center', backgroundColor: palette.dark, paddingHorizontal: 13, paddingVertical: 11 },
  secondary: { backgroundColor: palette.white, borderWidth: 1, borderColor: palette.border },
  buttonText: { color: palette.white, fontSize: 16, fontWeight: '600', textAlign: 'center', flexShrink: 1 },
  link: { minHeight: 36, justifyContent: 'center' },
  linkText: { color: palette.accent, fontSize: 14, fontWeight: '700', lineHeight: 20 },
  field: { flex: 1, minWidth: 0, gap: 6 },
  label: { fontSize: 13, fontWeight: '700', color: palette.ink },
  inputWrap: { minHeight: 49, borderWidth: 1, borderColor: palette.border, borderRadius: 9, flexDirection: 'row', alignItems: 'center', backgroundColor: palette.white },
  input: { flex: 1, minWidth: 0, paddingVertical: 12, paddingHorizontal: 13, fontSize: 16, color: palette.ink },
  fieldIcon: { marginRight: 12 },
  hero: { width: '100%', height: 126, backgroundColor: palette.grey, borderRadius: 12 },
  photo: { width: '100%', aspectRatio: 1.85, borderRadius: 9, backgroundColor: palette.grey, overflow: 'hidden' },
  photoBig: { aspectRatio: 1.5 },
  photoCompact: { aspectRatio: 2.4 },
  emptyPhoto: { alignItems: 'center', justifyContent: 'center', gap: 8 },
  card: { borderWidth: 1, borderColor: palette.border, borderRadius: 13, padding: 14, gap: 9, backgroundColor: palette.white },
  error: { color: palette.danger, fontSize: 14, lineHeight: 20 },
  chip: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, backgroundColor: palette.white, borderRadius: 9, borderWidth: 1, borderColor: palette.border },
  chipSelected: { backgroundColor: palette.grey, borderColor: palette.accent },
  chipLabel: { color: palette.muted, fontSize: 13, textAlign: 'center', fontWeight: '500' },
  chipLabelSelected: { color: palette.ink, fontWeight: '700' },
  row: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderColor: palette.border, marginTop: 3, paddingTop: 9 },
  price: { color: palette.ink, fontSize: 25, lineHeight: 31, fontWeight: '800', letterSpacing: -0.6 },
  statusPill: { alignSelf: 'flex-start', borderRadius: 6, paddingVertical: 5, paddingHorizontal: 9 },
  statusText: { fontSize: 13, fontWeight: '700', lineHeight: 18 },
});
