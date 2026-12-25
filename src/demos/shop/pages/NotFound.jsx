import { SearchX } from 'lucide-react';
import { to } from '../paths';
import { useTitle } from '../hooks';
import Button from '../atoms/Button';
import EmptyState from '../molecules/EmptyState';

export default function NotFound({ what = 'page' }) {
  useTitle('Not found');
  return (
    <div className="s-wrap s-section">
      <EmptyState icon={SearchX} title={`We could not find that ${what}`} action={<Button to={to('/shop')}>Browse the shop</Button>}>
        The link may be old, or the product may have been retired.
      </EmptyState>
    </div>
  );
}
