import { SearchForm } from '@/features/carly/SearchForm';
import { SwipeTabs } from '@/features/carly/SwipeTabs';

export default function Home() {
  return <SwipeTabs path="/"><SearchForm /></SwipeTabs>;
}
