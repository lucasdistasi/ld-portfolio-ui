import { Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/shared/shadcn/components/ui/dialog';
import { Button } from '@/shared/shadcn/components/ui/button';
import { DialogError } from '@/shared/components/DialogError';
import { ApiError } from '@/shared/errors/ApiError';
import { useGetGoldItem } from '../hooks/useGetGoldItem';
import type { GoldTransactionResponse } from '@/modules/transactions/types/responses/goldTransactionResponse';

interface Props {
  itemId: string | null;
  transaction: GoldTransactionResponse | null;
  onClose: () => void;
}

function fmt(value: number | null | undefined) {
  if (value == null) return '—';
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function ItemDetailDialog({ itemId, transaction, onClose }: Props) {
  const { data, isLoading, error } = useGetGoldItem(itemId);

  const open = !!itemId;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Transaction &amp; Item Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 px-6 py-4">
          {transaction && (
            <section>
              <h3 className="text-muted-foreground mb-3 text-xs font-semibold tracking-wide uppercase">Transaction</h3>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                <div className="flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">Date</p>
                  <p className="text-sm font-semibold">
                    {new Intl.DateTimeFormat('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    }).format(new Date(transaction.date + 'T00:00:00'))}
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">Type</p>
                  <p className="text-sm font-semibold">{transaction.transactionType}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">ARS Price</p>
                  <p className="text-sm font-semibold">ARS {fmt(transaction.arsPrice)}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">USD Price</p>
                  <p className="text-sm font-semibold">USD {fmt(transaction.usdPrice)}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">Currency</p>
                  <p className="text-sm font-semibold">{transaction.currency}</p>
                </div>
              </div>
            </section>
          )}

          <hr className="border-border" />

          <section>
            <h3 className="text-muted-foreground mb-3 text-xs font-semibold tracking-wide uppercase">Item</h3>

            {isLoading && (
              <div className="flex justify-center py-6">
                <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
              </div>
            )}

            {error && (
              <div>
                {error instanceof ApiError && error.problem ? (
                  <DialogError problem={error.problem} />
                ) : (
                  <p className="text-sm text-red-400">Failed to load item details.</p>
                )}
              </div>
            )}

            {data && (
              <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                <div className="flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">Price</p>
                  <p className="text-sm font-semibold">
                    ${Number(data.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">Grams</p>
                  <p className="text-sm font-semibold">{data.grams}g</p>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">Karat</p>
                  <p className="text-sm font-semibold">{data.karat}k</p>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">Type</p>
                  <p className="text-sm font-semibold">{data.type}</p>
                </div>
                <div className="col-span-2 flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">Description</p>
                  <p className="text-sm">{data.description}</p>
                </div>
                <div className="col-span-2 flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">Supplier</p>
                  <p className="text-sm font-semibold">{data.supplier.name}</p>
                </div>
              </div>
            )}
          </section>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="ghost" className="text-muted-foreground hover:bg-accent" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
