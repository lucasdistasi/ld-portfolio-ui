import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import type { StockFearAndGreedCardProps } from '../types/FearAndGreedCardProps';
import { formatFearGreedDescription, getFearGreedColor } from '../utils/getFearGreedClassification';

const CARD_TITLE = 'Stocks Fear & Greed Index';
const SOURCE = 'FearGreedMeter';

export function StockFearAndGreedCard({ data }: StockFearAndGreedCardProps) {
  const value = data?.value ?? null;
  const description = data?.description ?? null;
  const valueColor = value === null ? 'text-foreground' : getFearGreedColor(value);
  const descriptionColor = description === null ? 'text-foreground' : valueColor;

  return (
    <Card role="group" aria-label={CARD_TITLE} className="bg-card border-border text-card-foreground">
      <CardHeader className="pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
          {CARD_TITLE}
        </CardTitle>
        <p className="text-muted-foreground text-xs">Source: {SOURCE}</p>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center gap-2 py-6">
        <span className={`text-7xl font-bold tabular-nums ${valueColor}`}>{value ?? '—'}</span>
        <span className={`text-base font-semibold ${descriptionColor}`}>{formatFearGreedDescription(description)}</span>
      </CardContent>
    </Card>
  );
}
