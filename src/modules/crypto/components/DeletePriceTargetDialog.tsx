import { useState, type SubmitEvent } from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import type { CryptoPriceTargetResponse } from '@/modules/crypto/types/responses/cryptoPriceTargetResponse';
import { useDeletePriceTarget } from '@/modules/crypto/hooks/useDeletePriceTarget';
import { DialogError } from '@/shared/components/DialogError';
import { ApiError } from '@/shared/errors/ApiError';
import { Button } from '@/shared/shadcn/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/shadcn/components/ui/dialog';

interface Props {
  priceTarget: CryptoPriceTargetResponse;
  onClose: () => void;
  onDeleted: () => void;
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 8,
});

function formatCurrency(value: string): string {
  const amount = Number(value);
  return Number.isFinite(amount) ? currencyFormatter.format(amount) : '—';
}

export function DeletePriceTargetDialog({ priceTarget, onClose, onDeleted }: Props) {
  const { mutateAsync, isPending } = useDeletePriceTarget();
  const [apiError, setApiError] = useState<ApiError | null>(null);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setApiError(null);

    if (import.meta.env.MODE === 'mock') {
      onClose();
      return;
    }

    try {
      await mutateAsync(priceTarget.id);
      onDeleted();
    } catch (error) {
      setApiError(error instanceof ApiError ? error : new ApiError('Failed to delete crypto price target'));
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent className="max-w-md" closeDisabled={isPending}>
        <DialogHeader>
          <DialogTitle>Delete {priceTarget.crypto.name} price target?</DialogTitle>
          <DialogDescription>This action permanently deletes this price target and cannot be undone.</DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4 px-6 py-4"
          onSubmit={(event) => {
            void handleSubmit(event);
          }}
        >
          <div className="flex items-center gap-3">
            <img
              src={priceTarget.crypto.image ?? '/crypto-placeholder.svg'}
              alt=""
              aria-hidden="true"
              className="size-10 rounded-full object-contain"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = '/crypto-placeholder.svg';
              }}
            />
            <p className="font-medium">
              {priceTarget.crypto.name} <span className="text-muted-foreground">({priceTarget.crypto.symbol})</span>
            </p>
          </div>

          <div className="border-border bg-muted/30 rounded-md border px-4 py-3">
            <p className="text-muted-foreground text-xs">Target price</p>
            <p className="mt-1 font-mono text-sm tabular-nums">{formatCurrency(priceTarget.targetPrice.usd)}</p>
          </div>

          <div className="flex items-start gap-2 rounded-md border border-amber-500/30 bg-amber-500/5 p-3">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-400" aria-hidden="true" />
            <p className="text-muted-foreground text-xs">
              This will remove the price target from your tracking. Your crypto holdings will not be affected.
            </p>
          </div>

          {apiError &&
            (apiError.problem ? (
              <DialogError problem={apiError.problem} />
            ) : (
              <p role="alert" className="text-sm text-red-400">
                {apiError.message}
              </p>
            ))}

          <DialogFooter className="gap-2 p-0">
            <Button
              type="button"
              variant="ghost"
              className="text-muted-foreground hover:bg-accent"
              onClick={onClose}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={isPending}>
              <Trash2 className="size-4" aria-hidden="true" />
              {isPending ? 'Deleting…' : 'Delete price target'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
