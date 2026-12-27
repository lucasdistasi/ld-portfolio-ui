import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ApiError } from '@/shared/errors/ApiError';
import { DialogError } from '@/shared/components/DialogError';
import { useGetCryptoCatalog } from '@/modules/crypto/hooks/useGetCryptoCatalog';
import { usePostPriceTarget } from '@/modules/crypto/hooks/usePostPriceTarget';
import {
  createCryptoPriceTargetSchema,
  type CreateCryptoPriceTargetForm,
} from '@/modules/crypto/schemas/createCryptoPriceTarget.schema';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/shared/shadcn/components/ui/dialog';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import type { CryptoCatalogCryptoResponse } from '@/modules/crypto/types/responses/cryptoCatalogResponse';

const OTHER_CRYPTO = '__other__';

interface Props {
  open: boolean;
  onClose: () => void;
}

const EMPTY_FORM: CreateCryptoPriceTargetForm = {
  coinGeckoId: '',
  coinMarketCapId: '',
  targetPrice: '',
};

export function AddPriceTargetDialog({ open, onClose }: Props) {
  const [apiError, setApiError] = useState<ApiError | null>(null);
  const [selectedCrypto, setSelectedCrypto] = useState('');
  const catalogQuery = useGetCryptoCatalog({ enabled: open, includeTracked: true });
  const { mutateAsync } = usePostPriceTarget();
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<CreateCryptoPriceTargetForm>({
    resolver: zodResolver(createCryptoPriceTargetSchema),
    defaultValues: EMPTY_FORM,
  });
  const availableCryptos = catalogQuery.data?.cryptos ?? [];
  const noAvailableCryptos = !!catalogQuery.data && availableCryptos.length === 0;

  const handleCryptoChange = (value: string) => {
    setSelectedCrypto(value);
    clearErrors(['coinGeckoId', 'coinMarketCapId']);

    if (value === OTHER_CRYPTO) {
      setValue('coinGeckoId', '');
      setValue('coinMarketCapId', '');
      return;
    }

    const crypto = availableCryptos.find((item) => item.coinGeckoId === value);
    if (crypto) {
      setValue('coinGeckoId', crypto.coinGeckoId);
      setValue('coinMarketCapId', String(crypto.coinMarketCapId));
    }
  };

  const handleClose = () => {
    reset(EMPTY_FORM);
    setSelectedCrypto('');
    setApiError(null);
    onClose();
  };

  const onSubmit = async (form: CreateCryptoPriceTargetForm) => {
    setApiError(null);

    if (import.meta.env.MODE === 'mock') {
      handleClose();
      return;
    }

    try {
      await mutateAsync({
        coinGeckoId: form.coinGeckoId,
        coinMarketCapId: Number(form.coinMarketCapId),
        targetPrice: form.targetPrice.trim(),
      });
      handleClose();
    } catch (error) {
      setApiError(error instanceof ApiError ? error : new ApiError('Failed to add crypto price target'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && !isSubmitting && handleClose()}>
      <DialogContent className="max-w-md" closeDisabled={isSubmitting}>
        <DialogHeader>
          <DialogTitle>Add Crypto Price Target</DialogTitle>
        </DialogHeader>

        {apiError &&
          (apiError.problem ? (
            <DialogError problem={apiError.problem} />
          ) : (
            <p role="alert" className="mx-6 mt-6 mb-2 text-sm text-red-400">
              {apiError.message}
            </p>
          ))}

        <form className="px-6 py-4" onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
          <fieldset disabled={isSubmitting} className="m-0 min-w-0 space-y-4 border-0 p-0">
            {!noAvailableCryptos && (
              <div className="flex flex-col gap-1">
                <label htmlFor="create-price-target-crypto" className="text-muted-foreground text-xs">
                  Crypto
                </label>
                <Select value={selectedCrypto} onValueChange={handleCryptoChange} disabled={isSubmitting}>
                  <SelectTrigger
                    id="create-price-target-crypto"
                    aria-invalid={!!errors.coinGeckoId || !!errors.coinMarketCapId}
                    className={`bg-background border-border w-full ${
                      errors.coinGeckoId || errors.coinMarketCapId ? 'border-red-500 focus-visible:ring-red-500' : ''
                    }`}
                  >
                    <SelectValue placeholder="Select a crypto" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCryptos.map((crypto) => (
                      <SelectItem key={crypto.coinGeckoId} value={crypto.coinGeckoId}>
                        <span className="flex items-center gap-2">
                          {crypto.image && (
                            <img
                              src={crypto.image}
                              alt=""
                              aria-hidden="true"
                              className="size-5 rounded-full object-contain"
                            />
                          )}
                          {getCryptoLabel(crypto)}
                        </span>
                      </SelectItem>
                    ))}
                    <SelectItem value={OTHER_CRYPTO}>Other</SelectItem>
                  </SelectContent>
                </Select>
                {catalogQuery.isLoading && <p className="text-muted-foreground text-xs">Loading crypto catalog…</p>}
                {catalogQuery.error && (
                  <p role="alert" className="text-xs text-red-400">
                    Could not load the crypto catalog. You can still choose Other and enter the IDs manually.
                  </p>
                )}
              </div>
            )}

            {(selectedCrypto === OTHER_CRYPTO || noAvailableCryptos) && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex min-w-0 flex-col gap-1">
                  <label htmlFor="create-price-target-coingecko-id" className="text-muted-foreground text-xs">
                    CoinGecko ID
                  </label>
                  <Input
                    id="create-price-target-coingecko-id"
                    autoComplete="off"
                    maxLength={255}
                    placeholder="e.g. bitcoin"
                    {...register('coinGeckoId')}
                    aria-invalid={!!errors.coinGeckoId}
                    className={`bg-background border-border ${
                      errors.coinGeckoId ? 'border-red-500 focus-visible:ring-red-500' : ''
                    }`}
                  />
                  {errors.coinGeckoId?.message && <p className="text-xs text-red-400">{errors.coinGeckoId.message}</p>}
                </div>

                <div className="flex min-w-0 flex-col gap-1">
                  <label htmlFor="create-price-target-coinmarketcap-id" className="text-muted-foreground text-xs">
                    CoinMarketCap ID
                  </label>
                  <Input
                    id="create-price-target-coinmarketcap-id"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="e.g. 1"
                    {...register('coinMarketCapId')}
                    aria-invalid={!!errors.coinMarketCapId}
                    className={`bg-background border-border ${
                      errors.coinMarketCapId ? 'border-red-500 focus-visible:ring-red-500' : ''
                    }`}
                  />
                  {errors.coinMarketCapId?.message && (
                    <p className="text-xs text-red-400">{errors.coinMarketCapId.message}</p>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1">
              <label htmlFor="create-price-target-price" className="text-muted-foreground text-xs">
                Target price (USD)
              </label>
              <Input
                id="create-price-target-price"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="e.g. 100000"
                {...register('targetPrice')}
                aria-invalid={!!errors.targetPrice}
                className={`bg-background border-border ${
                  errors.targetPrice ? 'border-red-500 focus-visible:ring-red-500' : ''
                }`}
              />
              {errors.targetPrice?.message && <p className="text-xs text-red-400">{errors.targetPrice.message}</p>}
            </div>

            <DialogFooter className="gap-2 p-0">
              <Button
                type="button"
                variant="ghost"
                className="text-muted-foreground hover:bg-accent"
                onClick={handleClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" className="bg-blue-600 text-white hover:bg-blue-700" disabled={isSubmitting}>
                {isSubmitting ? 'Saving…' : 'Save Price Target'}
              </Button>
            </DialogFooter>
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function getCryptoLabel(crypto: CryptoCatalogCryptoResponse): string {
  const name = crypto.name ?? crypto.coinGeckoId;
  return crypto.ticker ? `${name} (${crypto.ticker})` : name;
}
