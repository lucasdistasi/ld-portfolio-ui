import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import type { FearGreedComparisonCardProps } from '../types/FearGreedCardProps';
import { getFearGreedClassification } from '../utils/getFearGreedClassification';

export function FearGreedComparisonCard({ title, indexes }: FearGreedComparisonCardProps) {
  return (
    <Card role="group" aria-label={title} className="bg-card border-border text-card-foreground">
      <CardHeader className="pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center gap-2 py-6">
        <div className="grid w-full grid-cols-3 gap-2">
          {indexes.map((index) => {
            const classification = getFearGreedClassification(index.value);

            return (
              <div key={index.source} className="flex min-w-0 flex-col items-center gap-1 text-center">
                <span className="text-muted-foreground text-xs font-medium">{index.source}</span>
                <span className={`text-4xl font-bold tabular-nums ${classification.color}`}>{index.value}</span>
                <span className={`text-xs font-semibold ${classification.color}`}>{classification.label}</span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
