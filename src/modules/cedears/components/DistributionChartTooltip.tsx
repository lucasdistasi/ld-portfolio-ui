import { SensitiveValue } from '@/shared/components/SensitiveValue';

interface DistributionChartTooltipProps {
  active?: boolean;
  payload?: { name: string; value: number; payload: { balance: string | number } }[];
}

export function DistributionChartTooltip({ active, payload }: DistributionChartTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  if (!item) return null;

  return (
    <div className="border-border bg-popover rounded-lg border px-3 py-2 shadow-lg">
      <p className="text-muted-foreground text-xs">{item.name}</p>
      <p className="text-foreground text-sm font-semibold">{item.value.toFixed(2)}%</p>
      <p className="text-muted-foreground text-xs">
        <SensitiveValue>
          $
          {Number(item.payload.balance).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </SensitiveValue>
      </p>
    </div>
  );
}
