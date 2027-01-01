export const tabs = [
  { title: 'Home', path: '/' },
  { title: 'Apartments', path: '/apartments' },
  { title: 'Reservations', path: '/reservations' },
] as const;

export type TabPath = typeof tabs[number]['path'];

/** Only an intentional, predominantly horizontal swipe moves to an adjacent tab. */
export function swipeDestination(current: TabPath, dx: number, dy: number, velocityX: number): TabPath | undefined {
  const horizontal = Math.abs(dx);
  const vertical = Math.abs(dy);
  if (!Number.isFinite(horizontal) || !Number.isFinite(vertical) || !Number.isFinite(velocityX)) return;
  if (horizontal < 1.5 * vertical) return;
  const quickSwipe = horizontal >= 50 && Math.abs(velocityX) >= 500 && Math.sign(velocityX) === Math.sign(dx);
  if (horizontal < 80 && !quickSwipe) return;
  const index = tabs.findIndex((tab) => tab.path === current);
  if (index < 0) return;
  return tabs[index + (dx < 0 ? 1 : -1)]?.path;
}
