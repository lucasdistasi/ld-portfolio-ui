import { Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/shared/shadcn/components/ui/dialog';
import { Button } from '@/shared/shadcn/components/ui/button';
import { DialogError } from '@/shared/components/DialogError';
import { ApiError } from '@/shared/errors/ApiError';
import { useGetGoldItem } from '../hooks/useGetGoldItem';
import { ItemDetailGrid } from './ItemDetailGrid';
import { TransactionCard } from './TransactionCard';
import { UnrealizedPnlSection } from './UnrealizedPnlSection';
import type { GoldTransactionResponse } from '@/modules/transactions/types/responses/goldTransactionResponse';

interface Props {
  itemId: string | null;
  transaction: GoldTransactionResponse | null;
  onClose: () => void;
}

export function ItemDetailDialog({ itemId, transaction, onClose }: Props) {
  const { data, isLoading, error } = useGetGoldItem(itemId);

  const open = !!itemId;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Transaction Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 px-6 py-4">
          {transaction && (
            <section>
              <TransactionCard transaction={transaction} />
            </section>
          )}

          <hr className="border-border" />

          {data && <UnrealizedPnlSection value={data.unrealizedPnl} />}

          <hr className="border-border" />

          <section>
            <h3 className="text-muted-foreground mb-3 text-xs font-semibold tracking-wide uppercase">Item Details</h3>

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

            {data && <ItemDetailGrid response={data} />}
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
