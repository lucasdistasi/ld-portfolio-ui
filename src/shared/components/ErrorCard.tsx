import { AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/shared/shadcn/components/ui/card';

export interface ErrorCardProps {
  status?: string | number;
  title?: string;
  detail?: string;
  errors?: string[];
}

export function ErrorCard({ status, title = 'Error', detail, errors }: ErrorCardProps) {
  return (
    <Card className="border-red-500/30 bg-red-500/5">
      <CardContent className="flex items-start gap-3 p-6">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
        <div className="space-y-2">
          <p className="font-semibold text-red-400">{status ? `${title} (${status})` : title}</p>
          {detail && <p className="text-muted-foreground text-sm">{detail}</p>}
          {errors && errors.length > 0 && (
            <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
              {errors.map((msg) => (
                <li key={msg}>{msg}</li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
