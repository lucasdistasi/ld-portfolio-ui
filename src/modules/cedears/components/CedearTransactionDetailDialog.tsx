import { Button } from '@/shared/shadcn/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/shared/shadcn/components/ui/dialog';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import type { CedearTransactionResponse } from '@/modules/transactions/types/responses/cedearTransactionResponse';

interface Props {
  transaction: CedearTransactionResponse | null;
  onClose: () => void;
}

function formatCurrency(value: string) {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value));
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export function CedearTransactionDetailDialog({ transaction, onClose }: Props) {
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
              <dd className="text-sm">{formatDate(transaction.date)}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground text-xs">Ticker</dt>
              <dd className="text-sm font-medium">{transaction.ticker}</dd>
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
              <dt className="text-muted-foreground text-xs">Quantity</dt>
              <dd className="text-sm font-semibold">
                <SensitiveValue>{transaction.quantity}</SensitiveValue>
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground text-xs">ARS Cost Basis</dt>
              <dd className="text-sm font-semibold">
                ARS <SensitiveValue>{formatCurrency(transaction.arsCostBasis)}</SensitiveValue>
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground text-xs">USD Cost Basis</dt>
              <dd className="text-sm font-semibold">
                USD <SensitiveValue>{formatCurrency(transaction.usdCostBasis)}</SensitiveValue>
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground text-xs">CCL</dt>
              <dd className="text-sm font-semibold">{formatCurrency(transaction.ccl)}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground text-xs">Broker</dt>
              <dd className="text-sm">{transaction.broker}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground text-xs">Split adjusted</dt>
              <dd className="text-sm">{transaction.splitAdjusted ? 'Yes' : 'No'}</dd>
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
