import { Stack, router, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { CarlyProvider } from '@/features/carly/session';
import { tabs } from '@/features/carly/tabNavigation';

export default function RootLayout() {
  const pathname = usePathname();
  const active = pathname.startsWith('/apartments') ? '/apartments'
    : pathname.startsWith('/reservations') || pathname.startsWith('/sign-in') || pathname === '/booking-result' ? '/reservations' : '/';
  return (
    <GestureHandlerRootView style={styles.root}>
      <CarlyProvider>
        <SafeAreaView style={styles.root} edges={['top', 'left', 'right', 'bottom']}>
          <StatusBar style="dark" />
          <View style={styles.body}>
            <Stack screenOptions={({ route }) => ({
              headerShown: false,
              contentStyle: { backgroundColor: '#fff' },
              ...(['index', 'apartments/index', 'reservations'].includes(route.name)
                ? { animation: 'fade' as const, gestureEnabled: false }
                : {}),
            })} />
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
    </GestureHandlerRootView>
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
