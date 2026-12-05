import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { TrendBadge } from '@/shared/components/TrendBadge';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import type { PortfolioCardProps } from '@/modules/portfolio/types/PortfolioCardProps.ts';

export function PortfolioCard({ title, balance, percentChange24h, netChange24h }: PortfolioCardProps) {
  return (
    <Card role="group" aria-label={`${title} portfolio summary`} className="bg-card border-border text-card-foreground">
      <CardHeader className="pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <p className="text-muted-foreground text-xs">Current Balance</p>
          <p className="text-2xl font-semibold">
            <SensitiveValue>
              $
              {balance.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </SensitiveValue>
          </p>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-xs">% Change 24h</p>
            <TrendBadge value={percentChange24h} suffix="%" />
          </div>
          <div className="text-right">
            <p className="text-muted-foreground text-xs">Net Change 24h</p>
            <SensitiveValue>
              <TrendBadge value={netChange24h} prefix="$" />
            </SensitiveValue>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
