import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import type { CryptoFearAndGreedCardProps } from '../types/FearAndGreedCardProps';
import { formatFearGreedDescription, getFearGreedColor } from '../utils/getFearGreedClassification';

const CARD_TITLE = 'Crypto Fear & Greed Index';

export function CryptoFearAndGreedCard({ data }: CryptoFearAndGreedCardProps) {
  return (
    <Card role="group" aria-label={CARD_TITLE} className="bg-card border-border text-card-foreground">
      <CardHeader className="pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
          {CARD_TITLE}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center gap-2 py-6">
        <div className="grid w-full grid-cols-3 gap-2">
          {data.map((index) => {
            const valueColor = index.value === null ? 'text-foreground' : getFearGreedColor(index.value);
            const descriptionColor = index.description === null ? 'text-foreground' : valueColor;

            return (
              <div key={index.source} className="flex min-w-0 flex-col items-center gap-1 text-center">
                <span className="text-muted-foreground text-xs font-medium">{index.source}</span>
                <span className={`text-4xl font-bold tabular-nums ${valueColor}`}>{index.value ?? '—'}</span>
                <span className={`text-xs font-semibold ${descriptionColor}`}>
                  {formatFearGreedDescription(index.description)}
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
