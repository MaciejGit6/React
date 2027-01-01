import DateTimePicker from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Keyboard, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { dateString, parseDate, shortDate } from './dates';
import { Button, CalendarIcon, Field, palette, styles } from './ui';

type PickerFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  mode: 'date' | 'time';
  minimumDate?: Date;
};

function pickerDate(value: string, mode: PickerFieldProps['mode'], minimumDate?: Date) {
  if (mode === 'date') {
    const date = parseDate(value) ?? new Date();
    if (minimumDate && dateString(date) < dateString(minimumDate)) return new Date(minimumDate);
    return date;
  }
  const date = new Date();
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  date.setHours(match ? Number(match[1]) : 10, match ? Number(match[2]) : 0, 0, 0);
  return date;
}

function formatSelection(date: Date, mode: PickerFieldProps['mode']) {
  return mode === 'date'
    ? dateString(date)
    : String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0');
}

/** Uses the date or clock dialog already available in Expo Go on Android. */
export function DateTimeField({ label, value, onChange, mode, minimumDate }: PickerFieldProps) {
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState(() => pickerDate(value, mode, minimumDate));

  function showPicker() {
    Keyboard.dismiss();
    setSelection(pickerDate(value, mode, minimumDate));
    setOpen(true);
  }

  function confirm(date: Date) {
    onChange(formatSelection(date, mode));
    setOpen(false);
  }

  // Expo UI's native picker is not available in a browser. Keep the existing web input as a fallback.
  if (Platform.OS === 'web') {
    return <Field label={label} value={value}
      placeholder={mode === 'date' ? 'YYYY-MM-DD' : 'HH:MM'}
      onChangeText={onChange} autoCapitalize="none"
      icon={mode === 'date' ? <CalendarIcon /> : undefined} />;
  }

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: mode === 'date' ? shortDate(value) : value }}
        accessibilityHint={mode === 'date' ? 'Opens date picker' : 'Opens time picker'}
        onPress={showPicker}
        style={({ pressed }) => [styles.inputWrap, pressed && pickerStyles.pressed]}>
        <Text style={pickerStyles.value} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
          {mode === 'date' ? shortDate(value) : value}
        </Text>
        <View pointerEvents="none" style={pickerStyles.icon}>
          {mode === 'date' ? <CalendarIcon /> : (
            <View style={pickerStyles.clock}>
              <View style={pickerStyles.hourHand} />
              <View style={pickerStyles.minuteHand} />
            </View>
          )}
        </View>
      </Pressable>

      {open && Platform.OS === 'android' && (
        <DateTimePicker
          value={selection}
          mode={mode}
          display={mode === 'date' ? 'calendar' : 'clock'}
          presentation="dialog"
          minimumDate={mode === 'date' ? minimumDate : undefined}
          is24Hour
          accentColor={palette.dark}
          themeVariant="light"
          positiveButton={{ label: 'OK' }}
          negativeButton={{ label: 'Cancel' }}
          onValueChange={(_event, date) => confirm(date)}
          onDismiss={() => setOpen(false)}
        />
      )}

      {open && Platform.OS === 'ios' && (
        <Modal transparent animationType="fade" visible onRequestClose={() => setOpen(false)}>
          <View style={pickerStyles.modalBackdrop}>
            <View style={pickerStyles.modal}>
              <Text style={styles.subtitle}>{label}</Text>
              <DateTimePicker
                value={selection}
                mode={mode}
                display={mode === 'date' ? 'inline' : 'spinner'}
                minimumDate={mode === 'date' ? minimumDate : undefined}
                locale="en_GB"
                themeVariant="light"
                accentColor={palette.dark}
                onValueChange={(_event, date) => setSelection(date)}
              />
              <Button label="Confirm" onPress={() => confirm(selection)} />
              <Button secondary label="Cancel" onPress={() => setOpen(false)} />
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const pickerStyles = StyleSheet.create({
  value: { flex: 1, minWidth: 0, fontSize: 15, paddingVertical: 12, paddingLeft: 12, color: palette.ink },
  pressed: { opacity: 0.65 },
  icon: { justifyContent: 'center', alignItems: 'center' },
  clock: { width: 16, height: 16, borderRadius: 8, borderWidth: 1.5, borderColor: palette.ink, marginRight: 12 },
  hourHand: { position: 'absolute', width: 1.5, height: 5, left: 6, top: 2, backgroundColor: palette.ink },
  minuteHand: { position: 'absolute', width: 4, height: 1.5, left: 6, top: 6, backgroundColor: palette.ink },
  modalBackdrop: { flex: 1, backgroundColor: '#0006', padding: 18, alignItems: 'center', justifyContent: 'center' },
  modal: { width: '100%', maxWidth: 380, borderRadius: 12, padding: 16, gap: 12, backgroundColor: '#fff' },
});
