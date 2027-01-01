import { router } from 'expo-router';
import { Button, Muted, Screen, Title } from '@/features/carly/ui';

export default function Reservations() {
  return <Screen>
    <Title>My reservations</Title>
    <Muted>Cars and stays in one place.</Muted>
    <Muted>Sign-in and personal reservations will be added in the next implementation step.</Muted>
    <Button label="Back to car search" onPress={() => router.dismissTo('/')} />
  </Screen>;
}
