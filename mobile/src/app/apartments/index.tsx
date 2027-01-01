import { SearchForm } from '@/features/carly/SearchForm';
import { SwipeTabs } from '@/features/carly/SwipeTabs';

export default function Apartments() {
  return <SwipeTabs path="/apartments"><SearchForm flat /></SwipeTabs>;
}
