import { ArrowLeft } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

interface BackToDestination {
  to: string;
  label: string;
}

interface BackNavigationState {
  backTo?: BackToDestination;
}

interface BackToLinkProps {
  fallbackTo: string;
  fallbackLabel: string;
}

export function BackToLink({ fallbackTo, fallbackLabel }: BackToLinkProps) {
  const location = useLocation();
  const locationState = location.state as BackNavigationState | null;
  const backTo = locationState?.backTo;
  const destination = isBackToDestination(backTo) ? backTo : { to: fallbackTo, label: fallbackLabel };

  return (
    <Link
      to={destination.to}
      className="text-muted-foreground hover:text-foreground mb-3 inline-flex items-center gap-2 text-sm transition-colors"
    >
      <ArrowLeft aria-hidden="true" className="h-4 w-4" />
      Back to {destination.label}
    </Link>
  );
}

function isBackToDestination(value: unknown): value is BackToDestination {
  if (typeof value !== 'object' || value === null) return false;

  const { to, label } = value as Record<string, unknown>;
  return (
    typeof to === 'string' &&
    to.startsWith('/') &&
    !to.startsWith('//') &&
    typeof label === 'string' &&
    label.trim().length > 0
  );
}
