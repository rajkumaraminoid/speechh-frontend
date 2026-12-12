import { Link } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';
import { Compass } from 'lucide-react';
export default function NotFoundPage() {
  return <EmptyState icon={Compass} title="Page not found" message="The page you are looking for does not exist." action={<Link to="/" className="btn-primary">Back to dashboard</Link>} />;
}
