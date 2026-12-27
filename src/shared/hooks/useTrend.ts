export function getTrend(percentageChange: number | null | undefined) {
  let trend: 'up' | 'down' | 'flat' | null = null;
  if (percentageChange != null) {
    if (percentageChange > 0) trend = 'up';
    else if (percentageChange < 0) trend = 'down';
    else trend = 'flat';
  }

  let trendColor = 'text-muted-foreground';
  if (trend === 'up') trendColor = 'text-emerald-400';
  else if (trend === 'down') trendColor = 'text-red-400';

  return { trend, trendColor } as const;
}
