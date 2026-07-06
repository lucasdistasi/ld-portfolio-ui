import { Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/shared/shadcn/components/ui/dialog';
import { Button } from '@/shared/shadcn/components/ui/button';
import { DialogError } from '@/shared/components/DialogError';
import { ApiError } from '@/shared/errors/ApiError';
import { useGetGoldTransactionsByItemId } from '@/modules/transactions/hooks/useGetGoldTransactionsByItemId';
import type { AurumResponse } from '../types/responses/aurumResponse';

interface Props {
  item: AurumResponse | null;
  onClose: () => void;
}

function fmt(value: number | null | undefined) {
  if (value == null) return '—';
  return value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function ItemTransactionsDialog({ item, onClose }: Props) {
  const { data: transactions, isLoading, error } = useGetGoldTransactionsByItemId(item?.id ?? null);

  const open = !!item;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Item Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 px-6 py-4">
          {item && (
            <section>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                <div className="col-span-2 flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">Description</p>
                  <p className="text-sm font-semibold">{item.description}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">Type</p>
                  <p className="text-sm font-semibold">{item.type}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">Karat</p>
                  <p className="text-sm font-semibold">{item.karat}k</p>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">Grams</p>
                  <p className="text-sm font-semibold">{item.grams}g</p>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">Price</p>
                  <p className="text-sm font-semibold">
                    ${Number(item.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="col-span-2 flex flex-col gap-1">
                  <p className="text-muted-foreground text-xs">Supplier</p>
                  <p className="text-sm font-semibold">{item.supplier.name}</p>
                </div>
              </div>
            </section>
          )}

          <hr className="border-border" />

          <section>
            <h3 className="text-muted-foreground mb-3 text-xs font-semibold tracking-wide uppercase">
              Transactions Details
            </h3>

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
                  <p className="text-sm text-red-400">Failed to load transactions.</p>
                )}
              </div>
            )}

            {transactions && transactions.length === 0 && (
              <p className="text-muted-foreground py-6 text-center text-sm">No transactions found for this item.</p>
            )}

            {transactions && transactions.length > 0 && (
              <div className="space-y-3">
                {transactions.map((tx) => (
                  <div key={tx.id} className="border-border rounded-lg border p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-sm font-semibold">
                        {new Intl.DateTimeFormat('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        }).format(new Date(tx.date + 'T00:00:00'))}
                      </p>
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                          tx.transactionType === 'BUY'
                            ? 'bg-emerald-400/10 text-emerald-400'
                            : 'bg-red-400/10 text-red-400'
                        }`}
                      >
                        {tx.transactionType}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-sm">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-muted-foreground text-xs">ARS Price</span>
                        <span className="font-semibold text-blue-400">ARS {fmt(tx.arsPrice)}</span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-muted-foreground text-xs">USD Price</span>
                        <span className="font-semibold text-emerald-400">USD {fmt(tx.usdPrice)}</span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-muted-foreground text-xs">Currency</span>
                        <span
                          className={`inline-flex w-fit items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                            tx.currency === 'USD'
                              ? 'bg-emerald-400/10 text-emerald-400'
                              : 'bg-blue-400/10 text-blue-400'
                          }`}
                        >
                          {tx.currency}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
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
