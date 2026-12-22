import { SearchX } from 'lucide-react';
import { Button, EmptyState } from '../ui';
import { to } from '../paths';

export default function NotFoundPage() {
  return <EmptyState icon={SearchX} title="Page not found" body="That page does not exist in this demo." action={<Button variant="primary" to={to('')}>Go to the dashboard</Button>} />;
}
