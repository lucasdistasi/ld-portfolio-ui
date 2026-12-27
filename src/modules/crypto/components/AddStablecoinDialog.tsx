import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Info } from 'lucide-react';
import { ApiError } from '@/shared/errors/ApiError';
import { DialogError } from '@/shared/components/DialogError';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/shared/shadcn/components/ui/dialog';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { useGetPlatforms } from '@/modules/crypto/hooks/useGetPlatforms';
import { useGetCryptoCatalog } from '@/modules/crypto/hooks/useGetCryptoCatalog';
import { useUpsertStablecoinHolding } from '@/modules/crypto/hooks/useUpsertStablecoinHolding';
import {
  createStablecoinHoldingSchema,
  type StablecoinHoldingForm,
} from '@/modules/crypto/schemas/stablecoinHolding.schema';
import type { CryptoCatalogCryptoResponse } from '@/modules/crypto/types/responses/cryptoCatalogResponse';
import { STABLECOIN_OPTIONS } from './addTransactionDialog.options';

interface Props {
  open: boolean;
  onClose: () => void;
  platformId?: string;
  platformName?: string;
}

interface StablecoinChoice {
  value: string;
  label: string;
  imageUrl: string;
  coingeckoId: string;
  coinmarketcapId: string;
}

const PREDEFINED_STABLECOIN_CHOICES = STABLECOIN_OPTIONS.map(
  ({ value, symbol, label, imageUrl, coingeckoId, coinmarketcapId }) => ({
    value,
    label: `${label.split(' — ')[1]} (${symbol})`,
    imageUrl,
    coingeckoId,
    coinmarketcapId,
  }),
);

function mergeStablecoinChoices(userStablecoins: CryptoCatalogCryptoResponse[]): StablecoinChoice[] {
  const choicesByCoinGeckoId = new Map<string, StablecoinChoice>();

  PREDEFINED_STABLECOIN_CHOICES.forEach((choice) => {
    choicesByCoinGeckoId.set(choice.coingeckoId.toLowerCase(), choice);
  });

  userStablecoins.forEach((crypto) => {
    const key = crypto.coinGeckoId.toLowerCase();
    if (choicesByCoinGeckoId.has(key)) return;

    const name = crypto.name?.trim();
    const ticker = crypto.ticker?.trim();
    const label = getStablecoinChoiceLabel(name, ticker, crypto.coinGeckoId);

    choicesByCoinGeckoId.set(key, {
      value: `catalog:${key}`,
      label,
      imageUrl: crypto.image ?? '/crypto-placeholder.svg',
      coingeckoId: crypto.coinGeckoId,
      coinmarketcapId: String(crypto.coinMarketCapId),
    });
  });

  return [...choicesByCoinGeckoId.values()];
}

function getStablecoinChoiceLabel(name: string | undefined, ticker: string | undefined, coinGeckoId: string): string {
  if (name && ticker) return `${name} (${ticker})`;
  if (name) return name;
  if (ticker) return `${ticker} (${coinGeckoId})`;
  return coinGeckoId;
}

const createEmptyForm = (platformId = ''): StablecoinHoldingForm => ({
  stablecoinSelection: '',
  coingeckoId: '',
  coinmarketcapId: '',
  quantity: '',
  platformId,
});

function StablecoinOptionLabel({ imageUrl, children }: { imageUrl: string; children: ReactNode }) {
  return (
    <span className="flex items-center gap-2">
      <img
        src={imageUrl}
        alt=""
        aria-hidden="true"
        className="size-5 shrink-0 rounded-full object-contain"
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = '/crypto-placeholder.svg';
        }}
      />
      <span>{children}</span>
    </span>
  );
}

export function AddStablecoinDialog({ open, onClose, platformId, platformName }: Props) {
  const [apiError, setApiError] = useState<ApiError | null>(null);
  const { data: stablecoinCatalog } = useGetCryptoCatalog({ enabled: open, stablecoinsOnly: true });
  const stablecoinChoices = useMemo(
    () => mergeStablecoinChoices(stablecoinCatalog?.cryptos ?? []),
    [stablecoinCatalog?.cryptos],
  );
  const schema = useMemo(
    () => createStablecoinHoldingSchema(stablecoinChoices.map(({ value }) => value)),
    [stablecoinChoices],
  );
  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<StablecoinHoldingForm>({
    resolver: zodResolver(schema),
    defaultValues: createEmptyForm(platformId),
  });
  const { data: platforms = [], isLoading, isError } = useGetPlatforms({ enabled: open && !platformId });
  const { mutateAsync } = useUpsertStablecoinHolding();
  const stablecoinSelection = useWatch({ control, name: 'stablecoinSelection' });
  const selectedStablecoin = stablecoinChoices.find(({ value }) => value === stablecoinSelection);

  useEffect(() => {
    if (platformId) setValue('platformId', platformId);
  }, [platformId, setValue]);

  const handleClose = () => {
    reset(createEmptyForm(platformId));
    setApiError(null);
    onClose();
  };

  const onSubmit = async (form: StablecoinHoldingForm) => {
    setApiError(null);
    if (import.meta.env.MODE === 'mock') {
      handleClose();
      return;
    }

    const coinGeckoId =
      form.stablecoinSelection === 'other' ? form.coingeckoId.trim() : (selectedStablecoin?.coingeckoId ?? '');
    const coinMarketCapId =
      form.stablecoinSelection === 'other'
        ? Number(form.coinmarketcapId.trim())
        : Number(selectedStablecoin?.coinmarketcapId ?? '');
    try {
      await mutateAsync({
        coinGeckoId,
        coinMarketCapId,
        quantity: Number(form.quantity.trim()),
        platformId: form.platformId,
      });
      handleClose();
    } catch (error) {
      setApiError(error instanceof ApiError ? error : new ApiError('Failed to add stablecoin holding'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && !isSubmitting && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Stablecoin</DialogTitle>
        </DialogHeader>

        <div
          role="note"
          className="mx-6 mt-4 flex items-center gap-2 rounded-md border border-blue-500/30 bg-blue-500/5 px-3 py-2"
        >
          <Info className="h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
          <p className="text-muted-foreground text-xs">
            This replaces the current balance with the quantity entered instead of adding to it.
          </p>
        </div>

        {apiError?.problem && <DialogError problem={apiError.problem} />}
        {apiError && !apiError.problem && (
          <div className="mx-6 mt-6 mb-2 rounded-md border border-red-500/30 bg-red-500/5 p-3">
            <p className="text-sm text-red-400">{apiError.message}</p>
          </div>
        )}

        <form className="px-6 py-4" onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
          <fieldset disabled={isSubmitting} className="m-0 min-w-0 space-y-4 border-0 p-0">
            <div className="space-y-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="stablecoin-selection" className="text-muted-foreground text-xs">
                  Stablecoin
                </label>
                <Controller
                  control={control}
                  name="stablecoinSelection"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      disabled={isSubmitting}
                      onValueChange={(value) => {
                        field.onChange(value);
                        clearErrors(['stablecoinSelection', 'coingeckoId', 'coinmarketcapId']);
                        setApiError(null);
                      }}
                    >
                      <SelectTrigger
                        id="stablecoin-selection"
                        aria-label="Stablecoin"
                        aria-invalid={!!errors.stablecoinSelection}
                        className={`bg-background border-border w-full ${
                          errors.stablecoinSelection ? 'border-red-500 focus-visible:ring-red-500' : ''
                        }`}
                      >
                        <SelectValue placeholder="Select a stablecoin">
                          {selectedStablecoin && (
                            <StablecoinOptionLabel imageUrl={selectedStablecoin.imageUrl}>
                              {selectedStablecoin.label}
                            </StablecoinOptionLabel>
                          )}
                          {!selectedStablecoin && stablecoinSelection === 'other' && 'Other'}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {stablecoinChoices.map((stablecoin) => (
                          <SelectItem key={stablecoin.value} value={stablecoin.value}>
                            <StablecoinOptionLabel imageUrl={stablecoin.imageUrl}>
                              {stablecoin.label}
                            </StablecoinOptionLabel>
                          </SelectItem>
                        ))}
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.stablecoinSelection?.message && (
                  <p className="mt-1 text-xs text-red-400">{errors.stablecoinSelection.message}</p>
                )}
              </div>

              {stablecoinSelection === 'other' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="stablecoin-coingecko-id" className="text-muted-foreground text-xs">
                      CoinGecko ID
                    </label>
                    <Input
                      id="stablecoin-coingecko-id"
                      placeholder="e.g. tether"
                      maxLength={255}
                      aria-invalid={!!errors.coingeckoId}
                      className={`bg-background border-border ${
                        errors.coingeckoId ? 'border-red-500 focus-visible:ring-red-500' : ''
                      }`}
                      {...register('coingeckoId')}
                    />
                    {errors.coingeckoId?.message && (
                      <p className="mt-1 text-xs text-red-400">{errors.coingeckoId.message}</p>
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="stablecoin-coinmarketcap-id" className="text-muted-foreground text-xs">
                      CoinMarketCap ID
                    </label>
                    <Input
                      id="stablecoin-coinmarketcap-id"
                      placeholder="e.g. 825"
                      inputMode="numeric"
                      aria-invalid={!!errors.coinmarketcapId}
                      className={`bg-background border-border ${
                        errors.coinmarketcapId ? 'border-red-500 focus-visible:ring-red-500' : ''
                      }`}
                      {...register('coinmarketcapId')}
                    />
                    {errors.coinmarketcapId?.message && (
                      <p className="mt-1 text-xs text-red-400">{errors.coinmarketcapId.message}</p>
                    )}
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="stablecoin-quantity" className="text-muted-foreground mb-1 block text-xs">
                  Quantity
                </label>
                <Input
                  id="stablecoin-quantity"
                  type="number"
                  min="0"
                  step="any"
                  placeholder="0.00"
                  aria-invalid={!!errors.quantity}
                  aria-describedby="stablecoin-quantity-help"
                  className={`bg-background border-border ${
                    errors.quantity ? 'border-red-500 focus-visible:ring-red-500' : ''
                  }`}
                  {...register('quantity')}
                />
                <p id="stablecoin-quantity-help" className="text-muted-foreground mt-1 text-xs">
                  Total quantity owned on the selected platform.
                </p>
                {errors.quantity?.message && <p className="mt-1 text-xs text-red-400">{errors.quantity.message}</p>}
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="stablecoin-platform" className="text-muted-foreground text-xs">
                  Platform
                </label>
                {platformId && (
                  <>
                    <Input
                      id="stablecoin-platform"
                      aria-label="Platform"
                      value={platformName ?? platformId}
                      readOnly
                      className="bg-background border-border"
                    />
                    <input type="hidden" {...register('platformId')} />
                  </>
                )}
                {!platformId && (
                  <Controller
                    control={control}
                    name="platformId"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        disabled={isSubmitting}
                        onValueChange={(value) => {
                          field.onChange(value);
                          clearErrors('platformId');
                        }}
                      >
                        <SelectTrigger
                          id="stablecoin-platform"
                          aria-label="Platform"
                          aria-invalid={!!errors.platformId}
                          className={`bg-background border-border w-full ${
                            errors.platformId ? 'border-red-500 focus-visible:ring-red-500' : ''
                          }`}
                        >
                          <SelectValue placeholder="Select a platform" />
                        </SelectTrigger>
                        <SelectContent>
                          {isLoading && (
                            <SelectItem value="loading" disabled>
                              Loading platforms...
                            </SelectItem>
                          )}
                          {!isLoading &&
                            platforms.length > 0 &&
                            platforms.map((platform) => (
                              <SelectItem key={platform.id} value={platform.id}>
                                {platform.name}
                              </SelectItem>
                            ))}
                          {!isLoading && platforms.length === 0 && (
                            <SelectItem value="no-platforms" disabled>
                              No platforms found
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    )}
                  />
                )}
                {errors.platformId?.message && <p className="mt-1 text-xs text-red-400">{errors.platformId.message}</p>}
                {isError && <p className="text-xs text-red-400">Could not load platforms.</p>}
              </div>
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
                {isSubmitting ? 'Saving...' : 'Add Stablecoin'}
              </Button>
            </DialogFooter>
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  );
}
