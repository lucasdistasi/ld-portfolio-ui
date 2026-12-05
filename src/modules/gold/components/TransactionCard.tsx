import type { GoldTransactionResponse } from '@/modules/transactions/types/responses/goldTransactionResponse';
import { SensitiveValue } from '@/shared/components/SensitiveValue';

interface Props {
  transaction: GoldTransactionResponse;
}

function fmt(value: number | null | undefined) {
  if (value == null) return '—';
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function TransactionCard({ transaction }: Props) {
  return (
    <div className="border-border rounded-lg border p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-semibold">
          {new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }).format(new Date(transaction.date + 'T00:00:00'))}
        </p>
        <span
          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
            transaction.transactionType === 'BUY' ? 'bg-emerald-400/10 text-emerald-400' : 'bg-red-400/10 text-red-400'
          }`}
        >
          {transaction.transactionType}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-3 text-sm">
        <div className="flex flex-col gap-0.5">
          <span className="text-muted-foreground text-xs">ARS Price</span>
          <span className="truncate font-semibold text-blue-400">
            ARS <SensitiveValue>{fmt(transaction.arsPrice)}</SensitiveValue>
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-muted-foreground text-xs">USD Price</span>
          <span className="truncate font-semibold text-emerald-400">
            USD <SensitiveValue>{fmt(transaction.usdPrice)}</SensitiveValue>
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-muted-foreground text-xs">Currency</span>
          <span
            className={`inline-flex w-fit items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
              transaction.currency === 'USD' ? 'bg-emerald-400/10 text-emerald-400' : 'bg-blue-400/10 text-blue-400'
            }`}
          >
            {transaction.currency}
          </span>
        </div>
      </div>
    </div>
  );
}
