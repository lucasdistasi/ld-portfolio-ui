import { TrendingDown, TrendingUp } from 'lucide-react';

interface TrendBadgeProps {
  value: number;
  prefix?: string;
  suffix?: string;
}

export function TrendBadge({ value, prefix = '', suffix = '' }: TrendBadgeProps) {
  const trendColor = value > 0 ? 'text-emerald-400' : value < 0 ? 'text-red-400' : 'text-muted-foreground';
  const Icon = value > 0 ? TrendingUp : value < 0 ? TrendingDown : null;

  return (
    <span className={`inline-flex items-center gap-1 text-sm font-medium ${trendColor}`}>
      {Icon && <Icon className="h-4 w-4" />}
      {value > 0 ? '+' : ''}
      {prefix}
      {value.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}
      {suffix}
    </span>
  );
}
