import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';
import { House } from 'lucide-react';
import { Button } from '@/shared/shadcn/components/ui/button';
import { ApiError } from '@/shared/errors/ApiError';

export default function ErrorPage() {
  const error = useRouteError();

  const status = isRouteErrorResponse(error)
    ? error.status
    : error instanceof ApiError
      ? (error.problem?.status ?? 500)
      : 500;

  const title = isRouteErrorResponse(error)
    ? error.statusText
    : error instanceof Error
      ? error.message
      : 'Internal Error';

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col items-center justify-center gap-6">
      <p className="text-8xl font-bold text-red-500">{status}</p>
      <h1 className="text-foreground text-2xl font-semibold">{title}</h1>
      <p className="text-muted-foreground max-w-md text-center text-sm">An unexpected error occurred.</p>
      <Button asChild className="gap-2 bg-blue-600 text-white hover:bg-blue-700">
        <Link to="/">
          <House className="h-4 w-4" /> Go back home
        </Link>
      </Button>
    </div>
  );
}
