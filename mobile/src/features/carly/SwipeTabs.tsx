import { router, usePathname } from 'expo-router';
import { useEffect, useState, type PropsWithChildren } from 'react';
import { Keyboard, Platform, TextInput, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { swipeDestination, type TabPath } from './tabNavigation';

export function SwipeTabs({ path, children }: PropsWithChildren<{ path: TabPath }>) {
  const pathname = usePathname();
  const [keyboardOpen, setKeyboardOpen] = useState(() => Keyboard.isVisible());

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setKeyboardOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardOpen(false));
    return () => { show.remove(); hide.remove(); };
  }, []);

  const pan = usePanGesture({
    enabled: Platform.OS !== 'web' && pathname === path && !keyboardOpen,
    runOnJS: true,
    // Preserve taps and vertical scrolling. Ignore multi-touch gestures.
    activeOffsetX: [-24, 24],
    failOffsetY: [-16, 16],
    maxPointers: 1,
    onDeactivate: (event) => {
      if (event.canceled || pathname !== path || Keyboard.isVisible() || TextInput.State.currentlyFocusedInput()) return;
      const destination = swipeDestination(path, event.translationX, event.translationY, event.velocityX);
      if (destination) router.dismissTo(destination);
    },
  });

  // One stable wrapper per top-level route; nested detail screens never attach the gesture.
  return <GestureDetector gesture={pan} touchAction="pan-y">
    <View collapsable={false} style={{ flex: 1 }}>{children}</View>
  </GestureDetector>;
}
