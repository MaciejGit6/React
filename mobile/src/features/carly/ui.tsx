import { Image } from 'expo-image';
import type { PropsWithChildren, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { imageUrl } from './catalog';

export const palette = { ink: '#1f1f1f', muted: '#6b6b6b', border: '#c7c7c7', dark: '#292929', grey: '#f0f0f0', white: '#fff' };
export function Screen({ children }: PropsWithChildren) {
  return <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">{children}</ScrollView>;
}
export function Title({ children, large = false }: PropsWithChildren<{ large?: boolean }>) {
  return <Text accessibilityRole="header" style={[styles.title, large && styles.large]}>{children}</Text>;
}
export function Muted({ children }: PropsWithChildren) {
  return <Text style={styles.muted}>{children}</Text>;
}
export function Button({ label, onPress, secondary = false, disabled = false }: { label: string; onPress: () => void; secondary?: boolean; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" disabled={disabled} accessibilityState={{ disabled }} onPress={onPress}
    style={({ pressed }) => [styles.button, secondary && styles.secondary, (disabled || pressed) && { opacity: 0.6 }]}>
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
      {icon}
    </View>
  </View>;
}
export function CalendarIcon() {
  return <Image source={require('../../../assets/images/carly/calendar.svg')} style={{ width: 16, height: 16, marginRight: 12 }} contentFit="contain" />;
}
export function Photo({ url, flat, big = false }: { url?: string; flat?: boolean; big?: boolean }) {
  return url ? <Image source={{ uri: imageUrl(url) }} style={[styles.photo, big && { height: 184 }]} contentFit="cover" accessibilityLabel={flat ? 'Apartment photo' : 'Vehicle photo'} />
    : <View style={[styles.photo, big && { height: 184 }]}><Muted>{flat ? 'Apartment photo' : 'Vehicle photo'}</Muted></View>;
}
export function Card({ children, onPress }: PropsWithChildren<{ onPress?: () => void }>) {
  return onPress ? <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.7 }]}>{children}</Pressable>
    : <View style={styles.card}>{children}</View>;
}
export function ErrorText({ children }: PropsWithChildren) {
  return <Text accessibilityRole="alert" style={styles.error}>{children}</Text>;
}
export function Chip({ label, onPress }: { label: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={styles.chip}><Text style={styles.chipLabel}>{label}</Text></Pressable>;
}
export function Row({ children }: PropsWithChildren) {
  return <View style={styles.row}>{children}</View>;
}
export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  content: { paddingHorizontal: 24, paddingTop: 28, paddingBottom: 24, gap: 12, width: '100%', maxWidth: 620, alignSelf: 'center' },
  title: { color: palette.ink, fontSize: 24, fontWeight: '700', lineHeight: 31 },
  large: { fontSize: 28, lineHeight: 35, marginLeft: 16 },
  muted: { color: palette.muted, fontSize: 14, lineHeight: 20 },
  body: { color: palette.ink, fontSize: 16, lineHeight: 23 },
  subtitle: { color: palette.ink, fontSize: 18, fontWeight: '700', lineHeight: 24 },
  strong: { color: palette.ink, fontSize: 15, fontWeight: '600', lineHeight: 21 },
  button: { minHeight: 48, borderRadius: 8, justifyContent: 'center', alignItems: 'center', backgroundColor: palette.dark, paddingHorizontal: 12, paddingVertical: 9 },
  secondary: { backgroundColor: '#e3e3e3', borderWidth: 1, borderColor: '#767676' },
  buttonText: { color: '#fff', fontSize: 16, textAlign: 'center' },
  link: { minHeight: 30, justifyContent: 'center' },
  linkText: { color: '#474747', fontSize: 14, fontWeight: '700' },
  field: { flex: 1, minWidth: 0, gap: 6 },
  label: { fontSize: 14, fontWeight: '600', color: palette.ink },
  inputWrap: { minHeight: 48, borderWidth: 1, borderColor: palette.border, borderRadius: 8, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff' },
  input: { flex: 1, minWidth: 0, paddingVertical: 12, paddingHorizontal: 14, fontSize: 16, color: palette.ink },
  photo: { height: 74, borderRadius: 4, backgroundColor: palette.grey, justifyContent: 'center', overflow: 'hidden' },
  card: { borderWidth: 1, borderColor: palette.border, borderRadius: 8, padding: 12, gap: 7, backgroundColor: '#fff' },
  error: { color: '#9e2424', fontSize: 14, lineHeight: 20 },
  chip: { flex: 1, minHeight: 36, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, backgroundColor: palette.grey, borderRadius: 18, borderWidth: 1, borderColor: palette.border },
  chipLabel: { color: palette.muted, fontSize: 13, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
});
