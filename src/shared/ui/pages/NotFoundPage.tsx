import { Link } from 'react-router-dom';
import { House } from 'lucide-react';
import { Button } from '@/shared/shadcn/components/ui/button';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center gap-6">
      <p className="text-8xl font-bold text-blue-500">404</p>
      <h1 className="text-2xl font-semibold text-foreground">Page Not Found</h1>
      <p className="text-muted-foreground text-sm">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Button
        asChild
        className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
      >
        <Link to="/">
          <House className="h-4 w-4" /> Go back home
        </Link>
      </Button>
    </div>
  );
}
