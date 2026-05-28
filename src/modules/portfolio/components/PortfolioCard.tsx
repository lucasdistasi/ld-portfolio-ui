import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/shadcn/components/ui/card';
import { TrendingDown, TrendingUp } from 'lucide-react';

interface PortfolioCardProps {
  title: string;
  currentBalance: number;
  percentageChange24h: number;
  netChange24h: number;
}

export function PortfolioCard({
  title,
  currentBalance,
  percentageChange24h,
  netChange24h,
}: PortfolioCardProps) {
  const isPositive = percentageChange24h >= 0;
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;
  const trendColor = isPositive ? 'text-emerald-400' : 'text-red-400';
  const sign = isPositive ? '+' : '';

  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <p className="text-xs text-muted-foreground">Current Balance</p>
          <p className="text-2xl font-semibold">
            $
            {currentBalance.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">% Change 24h</p>
            <p className={`text-sm font-medium ${trendColor}`}>
              {sign}
              {percentageChange24h.toFixed(2)}%
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Net Change 24h</p>
            <p className={`text-sm font-medium ${trendColor}`}>
              {sign}$
              {Math.abs(netChange24h).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          </div>
          <TrendIcon className={`h-6 w-6 ${trendColor}`} />
        </div>
      </CardContent>
    </Card>
  );
}
