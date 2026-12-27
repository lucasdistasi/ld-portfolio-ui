import { TrendingDown, TrendingUp, type LucideIcon } from 'lucide-react';

interface TrendBadgeProps {
  value: number;
  prefix?: string;
  suffix?: string;
}

export function TrendBadge({ value, prefix = '', suffix = '' }: TrendBadgeProps) {
  let trendColor = 'text-muted-foreground';
  let Icon: LucideIcon | null = null;
  if (value > 0) {
    trendColor = 'text-emerald-400';
    Icon = TrendingUp;
  } else if (value < 0) {
    trendColor = 'text-red-400';
    Icon = TrendingDown;
  }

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
