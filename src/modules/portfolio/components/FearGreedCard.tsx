import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import type { FearGreedCardProps } from '../types/FearGreedCardProps';
import { getFearGreedClassification } from '../utils/getFearGreedClassification';

export function FearGreedCard({ title, source, value }: FearGreedCardProps) {
  const classification = getFearGreedClassification(value);

  return (
    <Card role="group" aria-label={title} className="bg-card border-border text-card-foreground">
      <CardHeader className="pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">{title}</CardTitle>
        <p className="text-muted-foreground text-xs">Source: {source}</p>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center gap-2 py-6">
        <span className={`text-7xl font-bold tabular-nums ${classification.color}`}>{value}</span>
        <span className={`text-base font-semibold ${classification.color}`}>{classification.label}</span>
      </CardContent>
    </Card>
  );
}
