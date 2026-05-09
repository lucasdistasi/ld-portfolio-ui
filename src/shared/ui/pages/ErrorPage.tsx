import { Link, useRouteError, isRouteErrorResponse } from "react-router-dom";
import { House } from "lucide-react";
import { Button } from "@/shadcn/components/ui/button";

export default function ErrorPage() {
  const error = useRouteError();

  let message = "An unexpected error occurred.";

  if (isRouteErrorResponse(error)) {
    message = error.statusText;
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center gap-6">
      <p className="text-8xl font-bold text-red-500">500</p>
      <h1 className="text-2xl font-semibold text-foreground">Internal Error</h1>
      <p className="text-muted-foreground text-sm text-center max-w-md">
        {message}
      </p>
      <Button
        asChild
        className="bg-violet-600 hover:bg-violet-700 text-white gap-2"
      >
        <Link to="/">
          <House className="h-4 w-4" /> Go back home
        </Link>
      </Button>
    </div>
  );
}
