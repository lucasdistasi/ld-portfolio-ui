import { Loader2 } from 'lucide-react';

export function RouteHydrateFallback() {
  return (
    <div aria-label="Loading page" className="text-muted-foreground grid min-h-screen place-items-center" role="status">
      <Loader2 aria-hidden="true" className="h-6 w-6 animate-spin" />
    </div>
  );
}
