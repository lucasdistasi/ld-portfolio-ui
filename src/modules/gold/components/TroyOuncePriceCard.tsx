import { TrendingDown, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { useGetTroyOuncePrice } from '@/modules/gold/hooks/useGetTroyOuncePrice';

function TrendBadge({ value, prefix = '' }: { value: number; prefix?: string }) {
  const positive = value >= 0;
  const color = positive ? 'text-emerald-400' : 'text-red-400';
  const Icon = positive ? TrendingUp : TrendingDown;

  return (
    <span className={`flex items-center gap-1 text-sm font-medium ${color}`}>
      <Icon className="h-4 w-4" />
      {positive ? '+' : ''}
      {prefix}
      {Math.abs(value).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}
    </span>
  );
}

export const TroyOuncePriceCard = () => {
  const { data, isLoading, error } = useGetTroyOuncePrice();

  const isPositive = (data?.percentageChange ?? 0) >= 0;
  const trendColor = isPositive ? 'text-emerald-400' : 'text-red-400';
  const PriceIcon = isPositive ? TrendingUp : TrendingDown;

  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
          24k Gold — Troy Ounce
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-5 w-48" />
          </div>
        ) : error ? (
          <div>
            <p className="text-muted-foreground text-xs">Price</p>
            <p className="text-muted-foreground text-sm">Could not load gold price data.</p>
          </div>
        ) : (
          <>
            <div>
              <p className="text-muted-foreground text-xs">Price</p>
              <p className="text-2xl font-semibold">
                $
                {Number(data!.price).toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                })}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs">Net 24h</p>
                <TrendBadge value={Number(data!.netChange)} prefix="$" />
              </div>
              <div className="text-right">
                <p className="text-muted-foreground text-xs">% 24h</p>
                <TrendBadge value={Number(data!.percentageChange)} />
              </div>
              <PriceIcon className={`h-6 w-6 ${trendColor}`} />
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};
