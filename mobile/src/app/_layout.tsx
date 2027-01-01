import { Stack, router, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CarlyProvider } from '@/features/carly/session';

const tabs = [
  { title: 'Home', path: '/' },
  { title: 'Apartments', path: '/apartments' },
  { title: 'Reservations', path: '/reservations' },
] as const;

export default function RootLayout() {
  const pathname = usePathname();
  const active = pathname.startsWith('/apartments') ? '/apartments'
    : pathname.startsWith('/reservations') || pathname.startsWith('/sign-in') || pathname === '/booking-result' ? '/reservations' : '/';
  return (
    <CarlyProvider>
      <SafeAreaView style={styles.root} edges={['top', 'left', 'right', 'bottom']}>
        <StatusBar style="dark" />
        <View style={styles.body}>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#fff' } }} />
        </View>
        <View style={styles.navigation}>
          {tabs.map((tab) => (
            <Pressable key={tab.path} accessibilityRole="tab" accessibilityState={{ selected: active === tab.path }}
              onPress={() => { if (pathname !== tab.path) router.dismissTo(tab.path); }}
              style={({ pressed }) => [styles.tab, active === tab.path && styles.selected, pressed && { opacity: 0.65 }]}>
              <Text style={[styles.label, active === tab.path && styles.selectedLabel]}>{tab.title}</Text>
            </Pressable>
          ))}
        </View>
      </SafeAreaView>
    </CarlyProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff' },
  body: { flex: 1 },
  navigation: { flexDirection: 'row', borderTopWidth: 1, borderColor: '#d1d1d1', paddingHorizontal: 12, paddingVertical: 6, gap: 6, backgroundColor: '#fff' },
  tab: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  selected: { backgroundColor: '#292929' },
  label: { fontSize: 14, color: '#4d4d4d', textAlign: 'center' },
  selectedLabel: { color: '#fff', fontWeight: '600' },
});
