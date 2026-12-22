import { Button } from '@/shared/shadcn/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/shared/shadcn/components/ui/dialog';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import type { CryptoTransactionResponse } from '@/modules/transactions/types/responses/cryptoTransactionResponse.ts';
import { formatDateTime } from '@/shared/utils/formatDateTime';

interface Props {
  transaction: CryptoTransactionResponse | null;
  onClose: () => void;
}

function formatCurrency(value: number) {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function CryptoTransactionDetailDialog({ transaction, onClose }: Props) {
  return (
    <Dialog open={transaction !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Transaction Details</DialogTitle>
        </DialogHeader>

        {transaction && (
          <dl className="grid grid-cols-2 gap-4 px-6 py-4">
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground text-xs">Transaction ID</dt>
              <dd className="font-mono text-sm">{transaction.id}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground text-xs">Date</dt>
              <dd className="text-sm">{formatDateTime(transaction.date)}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground text-xs">Asset</dt>
              <dd className="text-sm font-medium">
                {transaction.name} ({transaction.ticker})
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground text-xs">Type</dt>
              <dd>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                    transaction.transactionType === 'BUY'
                      ? 'bg-emerald-400/10 text-emerald-400'
                      : 'bg-red-400/10 text-red-400'
                  }`}
                >
                  {transaction.transactionType}
                </span>
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground text-xs">Net Amount</dt>
              <dd className="text-sm font-semibold">
                {transaction.currency} <SensitiveValue>{formatCurrency(Number(transaction.netAmount))}</SensitiveValue>
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground text-xs">Exchange</dt>
              <dd className="text-sm">{transaction.exchange}</dd>
            </div>
          </dl>
        )}

        <DialogFooter>
          <Button variant="ghost" className="text-muted-foreground hover:bg-accent" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
