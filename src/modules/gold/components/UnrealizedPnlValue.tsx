import type { UnrealizedPnlResponse } from '../types/responses/aurumResponse';
import { SensitiveValue } from '@/shared/components/SensitiveValue';

interface Props {
  value: UnrealizedPnlResponse | null;
  align?: 'left' | 'right';
}

const formatSignedValue = (value: string, suffix: '$' | '%') => {
  const numericValue = Number(value);
  const sign = numericValue > 0 ? '+' : numericValue < 0 ? '-' : '';
  const formattedValue = Math.abs(numericValue).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: suffix === '%' ? 4 : 2,
  });

  return suffix === '$' ? `${sign}$${formattedValue}` : `${sign}${formattedValue}%`;
};

export function UnrealizedPnlValue({ value, align = 'right' }: Props) {
  if (!value) {
    return <span className="text-muted-foreground">—</span>;
  }

  const netPnl = Number(value.netUnrealizedPnl);
  const colorClass = netPnl > 0 ? 'text-emerald-400' : netPnl < 0 ? 'text-red-400' : 'text-muted-foreground';

  return (
    <div className={`flex flex-col gap-0.5 ${align === 'left' ? 'items-start' : 'items-end'} ${colorClass}`}>
      <span className="font-semibold">
        <SensitiveValue>{formatSignedValue(value.netUnrealizedPnl, '$')}</SensitiveValue>
      </span>
      <span className="text-xs">{formatSignedValue(value.percentageUnrealizedPnl, '%')}</span>
    </div>
  );
}
