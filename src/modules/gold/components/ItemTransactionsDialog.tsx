import { Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/shared/shadcn/components/ui/dialog';
import { Button } from '@/shared/shadcn/components/ui/button';
import { DialogError } from '@/shared/components/DialogError';
import { ApiError } from '@/shared/errors/ApiError';
import { useGetGoldTransactionsByItemId } from '@/modules/transactions/hooks/useGetGoldTransactionsByItemId';
import { ItemDetailGrid } from './ItemDetailGrid';
import { TransactionCard } from './TransactionCard';
import { UnrealizedPnlSection } from './UnrealizedPnlSection';
import type { AurumResponse } from '../types/responses/aurumResponse';

interface Props {
  item: AurumResponse | null;
  onClose: () => void;
}

export function ItemTransactionsDialog({ item, onClose }: Props) {
  const { data: transactions, isLoading, error } = useGetGoldTransactionsByItemId(item?.id ?? null);

  const open = !!item;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex max-h-[85dvh] max-w-lg flex-col overflow-hidden">
        <DialogHeader className="shrink-0">
          <DialogTitle>Item Details</DialogTitle>
        </DialogHeader>

        <div className="dialog-scrollbar min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-6 py-4">
          {item && (
            <section>
              <ItemDetailGrid response={item} />
            </section>
          )}

          {item && (
            <>
              <hr className="border-border" />
              <UnrealizedPnlSection value={item.unrealizedPnl} />
            </>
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
                  <TransactionCard key={tx.id} transaction={tx} />
                ))}
              </div>
            )}
          </section>
        </div>

        <DialogFooter className="shrink-0 gap-2">
          <Button variant="ghost" className="text-muted-foreground hover:bg-accent" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
