import { useRef, useState, type SubmitEvent } from 'react';
import { ArrowLeftRight, CircleHelp, Pencil } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/shared/errors/ApiError';
import { DialogError } from '@/shared/components/DialogError';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Checkbox } from '@/shared/shadcn/components/ui/checkbox';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/shared/shadcn/components/ui/dialog';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import { useGetCryptoCatalog } from '@/modules/crypto/hooks/useGetCryptoCatalog';
import { useMakeCryptoTransfer } from '@/modules/crypto/hooks/useMakeCryptoTransfer';
import { useGetPlatforms } from '@/modules/crypto/hooks/useGetPlatforms';
import type { CryptoCatalogCryptoResponse } from '@/modules/crypto/types/responses/cryptoCatalogResponse';
import type { CryptoTransferRequest } from '@/modules/crypto/types/requests/cryptoTransferRequest';
import { createUuidV7 } from '@/shared/utils/createUuidV7';
import { addDecimalStrings, compareDecimalStrings, isPositiveDecimalWithinPrecision } from './transactionAmountMath';

interface CryptoPosition {
  holdingId: string;
  name: string;
  ticker: string;
  coingeckoId: string;
  quantity: string;
}

interface Props {
  position: CryptoPosition;
  platformId: string;
  platformName: string;
}

export function CryptoPositionActions({ position, platformId, platformName }: Props) {
  const queryClient = useQueryClient();
  const isPrivacyModeEnabled = usePrivacyMode((state) => state.isHidden);
  const [editOpen, setEditOpen] = useState(false);
  const [editQuantity, setEditQuantity] = useState('');
  const editQuantityInputRef = useRef<HTMLInputElement>(null);
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferQuantity, setTransferQuantity] = useState('');
  const [networkFee, setNetworkFee] = useState('');
  const [networkFeeCryptoId, setNetworkFeeCryptoId] = useState('');
  const [destinationPlatformId, setDestinationPlatformId] = useState('');
  const [sendFullQuantity, setSendFullQuantity] = useState(false);
  const [transferError, setTransferError] = useState<ApiError | null>(null);
  const [isRefreshingSourceBalance, setIsRefreshingSourceBalance] = useState(false);
  const sourceBalanceRefreshCountRef = useRef(0);
  const previousTransferAttemptRef = useRef<{ request: CryptoTransferRequest; idempotencyKey: string } | null>(null);
  const cryptoCatalogQuery = useGetCryptoCatalog({ enabled: transferOpen, platformId });
  const platformsQuery = useGetPlatforms({ enabled: transferOpen });
  const { mutateAsync: makeTransfer, isPending: isTransferPending } = useMakeCryptoTransfer();
  const feeCryptos = cryptoCatalogQuery.data?.cryptos ?? [];
  const selectedFeeCrypto = feeCryptos.find((crypto) => crypto.coinGeckoId === networkFeeCryptoId);
  const transferCrypto = feeCryptos.find((crypto) => crypto.coinGeckoId === position.coingeckoId);

  const destinationPlatforms = (platformsQuery.data ?? []).filter((platform) => platform.id !== platformId);

  const closeEditDialog = () => {
    setEditOpen(false);
    setEditQuantity('');
  };

  const openEditDialog = () => {
    setEditQuantity(String(position.quantity));
    setEditOpen(true);
  };

  const handleEditSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    closeEditDialog();
  };

  const closeTransferDialog = () => {
    setTransferOpen(false);
    setTransferQuantity('');
    setNetworkFee('');
    setNetworkFeeCryptoId('');
    setDestinationPlatformId('');
    setSendFullQuantity(false);
    setTransferError(null);
    previousTransferAttemptRef.current = null;
  };

  const refreshSourceBalance = async () => {
    sourceBalanceRefreshCountRef.current += 1;
    setIsRefreshingSourceBalance(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['getCryptoDetails', position.coingeckoId] }),
        queryClient.invalidateQueries({ queryKey: ['getPlatformDetails', platformId] }),
      ]);
    } finally {
      sourceBalanceRefreshCountRef.current -= 1;
      if (sourceBalanceRefreshCountRef.current === 0) setIsRefreshingSourceBalance(false);
    }
  };

  const openTransferDialog = () => {
    setTransferOpen(true);
    setTransferQuantity('');
    setNetworkFee('');
    setNetworkFeeCryptoId(position.coingeckoId);
    setDestinationPlatformId('');
    setSendFullQuantity(false);
    setTransferError(null);
    previousTransferAttemptRef.current = null;
    void refreshSourceBalance();
  };

  const transferQuantityAmount = transferQuantity.trim();
  const networkFeeAmount = networkFee.trim();
  const hasTransferQuantity = transferQuantityAmount !== '';
  const hasNetworkFee = networkFeeAmount !== '';
  const isTransferQuantityAmountValid = hasTransferQuantity && isPositiveDecimalWithinPrecision(transferQuantityAmount);
  const quantityToAvailableComparison = isTransferQuantityAmountValid
    ? compareDecimalStrings(transferQuantityAmount, position.quantity)
    : null;
  const isNetworkFeeAmountValid = !hasNetworkFee || isPositiveDecimalWithinPrecision(networkFeeAmount);
  const isNetworkFeeValid = !hasNetworkFee || (isNetworkFeeAmountValid && selectedFeeCrypto !== undefined);
  const feeIsTransferAsset =
    hasNetworkFee &&
    isNetworkFeeAmountValid &&
    transferCrypto !== undefined &&
    selectedFeeCrypto?.coinGeckoId === transferCrypto.coinGeckoId &&
    selectedFeeCrypto.coinMarketCapId === transferCrypto.coinMarketCapId;
  const quantityToFeeComparison =
    feeIsTransferAsset && isTransferQuantityAmountValid
      ? compareDecimalStrings(transferQuantityAmount, networkFeeAmount)
      : null;
  const sourceDebitWithFee =
    feeIsTransferAsset && isTransferQuantityAmountValid
      ? addDecimalStrings(transferQuantityAmount, networkFeeAmount)
      : null;
  const sourceDebitToAvailableComparison =
    sourceDebitWithFee !== null ? compareDecimalStrings(sourceDebitWithFee, position.quantity) : null;
  const sourceBalanceCoversSameAssetFee = !feeIsTransferAsset
    ? true
    : sendFullQuantity
      ? sourceDebitToAvailableComparison !== null && sourceDebitToAvailableComparison <= 0
      : quantityToFeeComparison === 1;
  const isTransferQuantityValid =
    isTransferQuantityAmountValid &&
    quantityToAvailableComparison !== null &&
    quantityToAvailableComparison <= 0 &&
    sourceBalanceCoversSameAssetFee;
  const exceedsAvailableQuantity = quantityToAvailableComparison === 1;
  const exceedsAvailableWithSameAssetFee =
    feeIsTransferAsset && sendFullQuantity && sourceDebitToAvailableComparison === 1;
  const transferQuantityError = !hasTransferQuantity
    ? null
    : !isTransferQuantityAmountValid
      ? 'Enter a positive quantity with at most 20 integer and 18 decimal digits.'
      : exceedsAvailableQuantity
        ? 'Quantity cannot exceed the available amount.'
        : exceedsAvailableWithSameAssetFee
          ? 'Available balance must cover the quantity plus the network fee.'
          : feeIsTransferAsset && !sendFullQuantity && quantityToFeeComparison !== null
            ? 'Quantity must be greater than the fee when it is paid in the transferred crypto.'
            : null;
  const networkFeeError = !hasNetworkFee
    ? null
    : !isNetworkFeeAmountValid
      ? 'Enter a positive fee with at most 20 integer and 18 decimal digits.'
      : !selectedFeeCrypto && !cryptoCatalogQuery.isLoading && !cryptoCatalogQuery.isError
        ? 'Select a fee crypto.'
        : null;
  const isTransferValid =
    isTransferQuantityValid && isNetworkFeeValid && destinationPlatformId !== '' && !isRefreshingSourceBalance;

  const handleTransferSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isTransferValid || isTransferPending) return;

    setTransferError(null);
    if (import.meta.env.MODE === 'mock') {
      closeTransferDialog();
      return;
    }

    const fee =
      hasNetworkFee && selectedFeeCrypto
        ? {
            amount: networkFee.trim(),
            asset: {
              coingeckoId: selectedFeeCrypto.coinGeckoId,
              coinMarketCapId: selectedFeeCrypto.coinMarketCapId,
            },
          }
        : undefined;
    const request: CryptoTransferRequest = {
      holdingId: position.holdingId,
      targetPlatformId: destinationPlatformId,
      quantityToTransfer: transferQuantity.trim(),
      sendFullQuantity,
      ...(fee ? { fee } : {}),
    };
    const previousAttempt = previousTransferAttemptRef.current;
    const isRetryOfSameRequest =
      previousAttempt !== null && JSON.stringify(previousAttempt.request) === JSON.stringify(request);
    const idempotencyKey = isRetryOfSameRequest ? previousAttempt.idempotencyKey : createUuidV7();

    previousTransferAttemptRef.current = { request, idempotencyKey };

    try {
      await makeTransfer({ request, idempotencyKey });
      closeTransferDialog();
    } catch (error) {
      setTransferError(error instanceof ApiError ? error : new ApiError('Failed to transfer crypto'));
    }
  };

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="text-muted-foreground hover:text-foreground hover:bg-accent gap-1"
        onClick={openEditDialog}
      >
        <Pencil className="h-3.5 w-3.5" />
        Edit
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="hover:bg-accent gap-1 text-blue-400 hover:text-blue-300"
        onClick={openTransferDialog}
      >
        <ArrowLeftRight className="h-3.5 w-3.5" />
        Transfer
      </Button>

      <Dialog open={editOpen} onOpenChange={(open) => !open && closeEditDialog()}>
        <DialogContent
          className="max-w-md"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            editQuantityInputRef.current?.focus();
          }}
        >
          <DialogHeader>
            <DialogTitle>Edit {position.name}</DialogTitle>
          </DialogHeader>

          <form className="space-y-4 px-6 py-4" onSubmit={handleEditSubmit}>
            <div className="flex flex-col gap-1">
              <label htmlFor="edit-platform-name" className="text-muted-foreground text-xs">
                Platform
              </label>
              <Input id="edit-platform-name" value={platformName} readOnly className="bg-muted/40 border-border" />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="edit-crypto-quantity" className="text-muted-foreground text-xs">
                Quantity
              </label>
              <Input
                id="edit-crypto-quantity"
                type={isPrivacyModeEnabled ? 'password' : 'number'}
                inputMode={isPrivacyModeEnabled ? 'decimal' : undefined}
                step={isPrivacyModeEnabled ? undefined : 'any'}
                value={editQuantity}
                onChange={(event) => setEditQuantity(event.target.value)}
                className="bg-background border-border"
                ref={editQuantityInputRef}
              />
            </div>
            <DialogFooter className="gap-2 p-0">
              <Button
                type="button"
                variant="ghost"
                className="text-muted-foreground hover:bg-accent"
                onClick={closeEditDialog}
              >
                Cancel
              </Button>
              <Button type="submit" className="bg-blue-600 text-white hover:bg-blue-700">
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={transferOpen} onOpenChange={(open) => !open && !isTransferPending && closeTransferDialog()}>
        <DialogContent
          className="max-w-md"
          closeDisabled={isTransferPending}
          onEscapeKeyDown={(event) => isTransferPending && event.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle>Transfer {position.name}</DialogTitle>
          </DialogHeader>

          {transferError &&
            (transferError.problem ? (
              <DialogError problem={transferError.problem} />
            ) : (
              <div role="alert" className="mx-6 mt-6 mb-2 rounded-md border border-red-500/30 bg-red-500/5 p-3">
                <p className="text-sm text-red-400">{transferError.message}</p>
              </div>
            ))}

          <form className="space-y-4 px-6 py-4" onSubmit={(event) => void handleTransferSubmit(event)}>
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <label htmlFor="transfer-quantity" className="text-muted-foreground text-xs">
                  Quantity to transfer
                </label>
                <Button
                  type="button"
                  variant="link"
                  size="xs"
                  className="h-auto p-0 text-xs"
                  disabled={isTransferPending || isRefreshingSourceBalance}
                  onClick={() => {
                    setTransferQuantity(position.quantity);
                    setTransferError(null);
                  }}
                >
                  Max
                </Button>
              </div>
              <Input
                id="transfer-quantity"
                type={isPrivacyModeEnabled ? 'password' : 'number'}
                inputMode={isPrivacyModeEnabled ? 'decimal' : undefined}
                min={isPrivacyModeEnabled ? undefined : '0'}
                max={isPrivacyModeEnabled ? undefined : position.quantity}
                step={isPrivacyModeEnabled ? undefined : 'any'}
                value={transferQuantity}
                onChange={(event) => {
                  setTransferQuantity(event.target.value);
                  setTransferError(null);
                }}
                disabled={isTransferPending || isRefreshingSourceBalance}
                aria-invalid={hasTransferQuantity && !isTransferQuantityValid}
                aria-describedby="transfer-quantity-hint"
                className="bg-background border-border"
              />
              <div className="flex items-center justify-between">
                <p id="transfer-quantity-hint" className="text-muted-foreground text-xs">
                  Available: <SensitiveValue>{position.quantity}</SensitiveValue>
                </p>
                <Button
                  type="button"
                  variant="link"
                  size="xs"
                  className="h-auto p-0 text-xs"
                  disabled={isTransferPending || isRefreshingSourceBalance}
                  onClick={() => void refreshSourceBalance()}
                >
                  Refresh balance
                </Button>
              </div>
              {transferQuantityError && <p className="text-xs text-red-400">{transferQuantityError}</p>}
              {isRefreshingSourceBalance && (
                <p role="status" className="text-muted-foreground text-xs">
                  Refreshing source balance…
                </p>
              )}
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-muted-foreground text-xs">Network fee</p>
              <div className="flex gap-2">
                <Input
                  id="transfer-network-fee"
                  type={isPrivacyModeEnabled ? 'password' : 'number'}
                  inputMode={isPrivacyModeEnabled ? 'decimal' : undefined}
                  min={isPrivacyModeEnabled ? undefined : '0'}
                  step={isPrivacyModeEnabled ? undefined : 'any'}
                  value={networkFee}
                  onChange={(event) => {
                    setNetworkFee(event.target.value);
                    setTransferError(null);
                  }}
                  disabled={isTransferPending || isRefreshingSourceBalance}
                  aria-invalid={hasNetworkFee && !isNetworkFeeValid}
                  aria-label="Network fee amount"
                  className="bg-background border-border min-w-0 flex-1"
                />
                <Select
                  value={networkFeeCryptoId}
                  onValueChange={(value) => {
                    setNetworkFeeCryptoId(value);
                    setTransferError(null);
                  }}
                  disabled={
                    isTransferPending ||
                    isRefreshingSourceBalance ||
                    cryptoCatalogQuery.isLoading ||
                    feeCryptos.length === 0
                  }
                >
                  <SelectTrigger
                    id="transfer-network-fee-crypto"
                    aria-label="Network fee crypto"
                    className="bg-background border-border w-auto min-w-32"
                  >
                    <SelectValue placeholder="Select crypto" />
                  </SelectTrigger>
                  <SelectContent>
                    {cryptoCatalogQuery.isLoading && (
                      <SelectItem value="catalog-loading" disabled>
                        Loading cryptos…
                      </SelectItem>
                    )}
                    {cryptoCatalogQuery.isError && (
                      <SelectItem value="catalog-error" disabled>
                        Could not load cryptos
                      </SelectItem>
                    )}
                    {!cryptoCatalogQuery.isLoading && !cryptoCatalogQuery.isError && feeCryptos.length === 0 && (
                      <SelectItem value="catalog-empty" disabled>
                        No cryptos available on this platform
                      </SelectItem>
                    )}
                    {feeCryptos.map((crypto) => (
                      <SelectItem key={crypto.coinGeckoId} value={crypto.coinGeckoId}>
                        <CryptoCatalogOption crypto={crypto} />
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {cryptoCatalogQuery.isError && (
                <p role="alert" className="text-xs text-red-400">
                  Could not load cryptos for this platform.
                </p>
              )}
              {networkFeeError && <p className="text-xs text-red-400">{networkFeeError}</p>}
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="send-full-quantity"
                checked={sendFullQuantity}
                disabled={isTransferPending || isRefreshingSourceBalance}
                onCheckedChange={(checked) => {
                  setSendFullQuantity(checked === true);
                  setTransferError(null);
                }}
              />
              <label htmlFor="send-full-quantity" className="text-sm">
                Send full quantity
              </label>
              <span
                className="text-muted-foreground inline-flex"
                role="img"
                aria-label="If checked, the receiver gets the full quantity entered and the network fee is added on top. If unchecked, the receiver gets the entered quantity minus the network fee."
                title="If checked, the receiver gets the full quantity entered and the network fee is added on top. If unchecked, the receiver gets the entered quantity minus the network fee."
              >
                <CircleHelp className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <hr className="border-border" />
            <div className="flex flex-col gap-1">
              <label htmlFor="transfer-from-platform" className="text-muted-foreground text-xs">
                From platform
              </label>
              <Input id="transfer-from-platform" value={platformName} readOnly className="bg-muted/40 border-border" />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="transfer-to-platform" className="text-muted-foreground text-xs">
                To platform
              </label>
              <Select
                value={destinationPlatformId}
                onValueChange={(value) => {
                  setDestinationPlatformId(value);
                  setTransferError(null);
                }}
                disabled={
                  isTransferPending ||
                  isRefreshingSourceBalance ||
                  platformsQuery.isLoading ||
                  destinationPlatforms.length === 0
                }
              >
                <SelectTrigger
                  id="transfer-to-platform"
                  aria-label="To platform"
                  className="bg-background border-border w-full"
                >
                  <SelectValue placeholder={platformsQuery.isLoading ? 'Loading platforms…' : 'Select a platform'} />
                </SelectTrigger>
                <SelectContent>
                  {destinationPlatforms.map((platform) => (
                    <SelectItem key={platform.id} value={platform.id}>
                      {platform.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {platformsQuery.isError && (
                <p role="alert" className="text-xs text-red-400">
                  Could not load platforms.{' '}
                  <Button
                    type="button"
                    variant="link"
                    size="xs"
                    className="h-auto p-0 text-xs"
                    onClick={() => void platformsQuery.refetch()}
                  >
                    Retry
                  </Button>
                </p>
              )}
              {!platformsQuery.isLoading && !platformsQuery.isError && destinationPlatforms.length === 0 && (
                <p role="status" className="text-muted-foreground text-xs">
                  No destination platforms available.
                </p>
              )}
            </div>
            <DialogFooter className="gap-2 p-0">
              <Button
                type="button"
                variant="ghost"
                className="text-muted-foreground hover:bg-accent"
                disabled={isTransferPending || isRefreshingSourceBalance}
                onClick={closeTransferDialog}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-blue-600 text-white hover:bg-blue-700"
                disabled={!isTransferValid || isTransferPending || isRefreshingSourceBalance}
              >
                {isTransferPending ? 'Transferring…' : 'Transfer'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function CryptoCatalogOption({ crypto }: { crypto: CryptoCatalogCryptoResponse }) {
  const label = getCryptoCatalogLabel(crypto);

  return (
    <span className="flex items-center gap-2">
      {crypto.image && (
        <img src={crypto.image} alt="" aria-hidden="true" className="size-5 rounded-full object-contain" />
      )}
      {label}
    </span>
  );
}

function getCryptoCatalogLabel(crypto: CryptoCatalogCryptoResponse) {
  if (crypto.name && crypto.ticker) return `${crypto.name} (${crypto.ticker})`;
  return crypto.ticker ?? crypto.name ?? crypto.coinGeckoId;
}
