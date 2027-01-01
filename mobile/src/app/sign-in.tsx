import { useLocalSearchParams } from 'expo-router';
import { SignIn } from '@/features/carly/SignIn';

export default function SignInRoute() {
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  return <SignIn returnTo={returnTo === 'car' || returnTo === 'flat' ? returnTo : 'reservations'} />;
}
