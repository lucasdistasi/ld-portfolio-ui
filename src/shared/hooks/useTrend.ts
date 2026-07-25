export function getTrend(percentageChange: number | null | undefined) {
  const trend =
    percentageChange != null ? (percentageChange > 0 ? 'up' : percentageChange < 0 ? 'down' : 'flat') : null;
  const trendColor = trend === 'up' ? 'text-emerald-400' : trend === 'down' ? 'text-red-400' : 'text-muted-foreground';

  return { trend, trendColor } as const;
}
