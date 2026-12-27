import { useState, type SubmitEvent } from 'react';
import type { CryptoPriceTargetResponse } from '@/modules/crypto/types/responses/cryptoPriceTargetResponse';
import { useGetPriceTargetById } from '@/modules/crypto/hooks/useGetPriceTargetById';
import { usePatchPriceTarget } from '@/modules/crypto/hooks/usePatchPriceTarget';
import { getPriceTargetPriceError } from '@/modules/crypto/schemas/priceTargetPrice';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { DialogError } from '@/shared/components/DialogError';
import { ApiError } from '@/shared/errors/ApiError';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/shared/shadcn/components/ui/dialog';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { getErrorProps } from '@/shared/utils/getErrorProps';

interface Props {
  priceTarget: CryptoPriceTargetResponse;
  onClose: () => void;
}

export function EditPriceTargetDialog({ priceTarget, onClose }: Props) {
  const isMockMode = import.meta.env.MODE === 'mock';
  const { data, isLoading, error, refetch } = useGetPriceTargetById(priceTarget.id, !isMockMode);
  const { mutateAsync, isPending } = usePatchPriceTarget();
  const priceTargetDetails = isMockMode ? priceTarget : data;

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent className="max-w-md" closeDisabled={isPending}>
        <DialogHeader>
          <DialogTitle>Edit price target</DialogTitle>
        </DialogHeader>

        {priceTargetDetails && (
          <PriceTargetEditForm
            priceTarget={priceTargetDetails}
            onClose={onClose}
            isPending={isPending}
            onPatch={(targetPrice) =>
              mutateAsync({
                priceTargetId: priceTarget.id,
                request: { targetPrice },
              })
            }
          />
        )}
        {!priceTargetDetails && (
          <div className="space-y-4 px-6 py-4">
            {isLoading && (
              <div role="status" aria-label="Loading price target details" className="space-y-4">
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-10 w-full" />
              </div>
            )}
            {!isLoading && error && (
              <div className="space-y-3">
                <ErrorCard {...getErrorProps(error)} />
                <Button type="button" variant="outline" onClick={() => void refetch()}>
                  Retry
                </Button>
              </div>
            )}
            <DialogFooter className="gap-2 p-0">
              <Button type="button" variant="ghost" className="text-muted-foreground hover:bg-accent" onClick={onClose}>
                Cancel
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

interface PriceTargetEditFormProps {
  priceTarget: CryptoPriceTargetResponse;
  onClose: () => void;
  isPending: boolean;
  onPatch: (targetPrice: string) => Promise<CryptoPriceTargetResponse>;
}

function PriceTargetEditForm({ priceTarget, onClose, isPending, onPatch }: PriceTargetEditFormProps) {
  const [targetPrice, setTargetPrice] = useState(priceTarget.targetPrice.usd);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [apiError, setApiError] = useState<ApiError | null>(null);
  const targetPriceError = getPriceTargetPriceError(targetPrice);
  const visibleTargetPriceError = hasSubmitted ? targetPriceError : null;

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);
    setApiError(null);
    if (targetPriceError) return;

    if (import.meta.env.MODE === 'mock') {
      onClose();
      return;
    }

    try {
      await onPatch(targetPrice.trim());
      onClose();
    } catch (error) {
      setApiError(error instanceof ApiError ? error : new ApiError('Failed to update crypto price target'));
    }
  };

  return (
    <form
      className="px-6 py-4"
      onSubmit={(event) => {
        void handleSubmit(event);
      }}
    >
      <fieldset disabled={isPending} className="m-0 min-w-0 space-y-4 border-0 p-0">
        {apiError &&
          (apiError.problem ? (
            <DialogError problem={apiError.problem} />
          ) : (
            <p role="alert" className="text-sm text-red-400">
              {apiError.message}
            </p>
          ))}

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

        <div className="flex flex-col gap-1">
          <label htmlFor="edit-price-target-price" className="text-muted-foreground text-xs">
            Target price (USD)
          </label>
          <Input
            id="edit-price-target-price"
            type="text"
            inputMode="decimal"
            value={targetPrice}
            onChange={(event) => {
              setTargetPrice(event.target.value);
              setApiError(null);
            }}
            aria-invalid={Boolean(visibleTargetPriceError)}
            aria-describedby={visibleTargetPriceError ? 'edit-price-target-price-error' : undefined}
            className="bg-background border-border"
          />
          {visibleTargetPriceError && (
            <p id="edit-price-target-price-error" role="alert" className="text-xs text-red-400">
              {visibleTargetPriceError}
            </p>
          )}
        </div>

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
          <Button type="submit" className="bg-blue-600 text-white hover:bg-blue-700" disabled={isPending}>
            {isPending ? 'Saving…' : 'Save'}
          </Button>
        </DialogFooter>
      </fieldset>
    </form>
  );
}
