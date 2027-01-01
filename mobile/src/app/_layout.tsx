import { Stack, router, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { CarlyProvider } from '@/features/carly/session';
import { tabs } from '@/features/carly/tabNavigation';
import { Icon, palette } from '@/features/carly/ui';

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
              contentStyle: { backgroundColor: palette.background },
              ...(['index', 'apartments/index', 'reservations'].includes(route.name)
                ? { animation: 'fade' as const, gestureEnabled: false }
                : {}),
            })} />
          </View>
          <View style={styles.navigation}>
            {tabs.map((tab) => (
              <Pressable key={tab.path} accessibilityRole="tab" accessibilityState={{ selected: active === tab.path }}
                onPress={() => { if (pathname !== tab.path) router.dismissTo(tab.path); }}
                style={({ pressed }) => [styles.tab, pressed && { opacity: 0.65 }]}>
                <View style={[styles.tabIcon, active === tab.path && styles.selected]}>
                  <Icon name={tab.path === '/' ? 'home' : tab.path === '/apartments' ? 'apartments' : 'reservations'} color={active === tab.path ? palette.white : palette.muted} size={23} />
                </View>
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
  root: { flex: 1, backgroundColor: palette.background },
  body: { flex: 1 },
  navigation: { flexDirection: 'row', borderTopWidth: 1, borderColor: palette.border, paddingHorizontal: 12, paddingVertical: 7, gap: 6, backgroundColor: palette.white },
  tab: { flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 4 },
  tabIcon: { width: 52, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  selected: { backgroundColor: palette.dark },
  label: { fontSize: 11, color: palette.muted, textAlign: 'center', fontWeight: '500' },
  selectedLabel: { color: palette.ink, fontWeight: '700' },
});
