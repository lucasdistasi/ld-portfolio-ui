import type { UnrealizedPnlResponse } from '../types/responses/aurumResponse';
import { SensitiveValue } from '@/shared/components/SensitiveValue';

interface Props {
  value: UnrealizedPnlResponse | null;
  align?: 'left' | 'right';
}

const formatSignedValue = (value: string, suffix: '$' | '%') => {
  const numericValue = Number(value);
  let sign = '';
  if (numericValue > 0) sign = '+';
  else if (numericValue < 0) sign = '-';
  const formattedValue = Math.abs(numericValue).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: suffix === '%' ? 4 : 2,
  });

  if (suffix === '$') return `${sign}$${formattedValue}`;
  return `${sign}${formattedValue}%`;
};

export function UnrealizedPnlValue({ value, align = 'right' }: Props) {
  if (!value) {
    return <span className="text-muted-foreground">—</span>;
  }

  const netPnl = Number(value.netUnrealizedPnl);
  let colorClass = 'text-muted-foreground';
  if (netPnl > 0) colorClass = 'text-emerald-400';
  else if (netPnl < 0) colorClass = 'text-red-400';

  return (
    <div className={`flex flex-col gap-0.5 ${align === 'left' ? 'items-start' : 'items-end'} ${colorClass}`}>
      <span className="font-semibold">
        <SensitiveValue>{formatSignedValue(value.netUnrealizedPnl, '$')}</SensitiveValue>
      </span>
      <span className="text-xs">{formatSignedValue(value.percentageUnrealizedPnl, '%')}</span>
    </div>
  );
}
