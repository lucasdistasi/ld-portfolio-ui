import { Info } from 'lucide-react';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import type { CryptoOption, FieldErrors, FormState, StablecoinOption } from './addTransactionDialog.types';
import { FieldLabel, GroupLabel } from './TransactionFormLabels';

type InputChangeHandler = (key: keyof FormState) => (event: React.ChangeEvent<HTMLInputElement>) => void;

function AssetOptionLabel({ imageUrl, children }: { imageUrl?: string; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-2">
      {imageUrl && (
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
      )}
      <span>{children}</span>
    </span>
  );
}

interface Props {
  form: FormState;
  fieldErrors: FieldErrors;
  isBuy: boolean;
  isManualCrypto: boolean;
  cryptoSectionTitle: string;
  stablecoinSectionTitle: string;
  quantityInfo: string;
  totalAmountInfo: string;
  unitPriceUnit: string | null;
  exchangeCryptos: CryptoOption[];
  stablecoinOptions: StablecoinOption[];
  onInputChange: InputChangeHandler;
  onCryptoChange: (cryptoSelection: string) => void;
  onStablecoinChange: (stablecoinSelection: string) => void;
}

export function TransactionTradeStep({
  form,
  fieldErrors,
  isBuy,
  isManualCrypto,
  cryptoSectionTitle,
  stablecoinSectionTitle,
  quantityInfo,
  totalAmountInfo,
  unitPriceUnit,
  exchangeCryptos,
  stablecoinOptions,
  onInputChange,
  onCryptoChange,
  onStablecoinChange,
}: Props) {
  const selectedCrypto = exchangeCryptos.find(({ coingeckoId }) => coingeckoId === form.cryptoSelection);
  const selectedStablecoin = stablecoinOptions.find(({ value }) => value === form.stablecoinSelection);

  return (
    <div className="space-y-6 pt-2">
      <div className="space-y-3">
        <GroupLabel>{cryptoSectionTitle}</GroupLabel>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <FieldLabel htmlFor="crypto-selection">Crypto on {form.exchange}</FieldLabel>
            <Select value={form.cryptoSelection} onValueChange={onCryptoChange}>
              <SelectTrigger
                id="crypto-selection"
                aria-label="Crypto on exchange"
                aria-invalid={!!fieldErrors.cryptoSelection}
                className={`bg-background border-border w-full ${
                  fieldErrors.cryptoSelection ? 'border-red-500 focus-visible:ring-red-500' : ''
                }`}
              >
                <SelectValue placeholder="Select a crypto">
                  {selectedCrypto ? (
                    <AssetOptionLabel imageUrl={selectedCrypto.imageUrl}>
                      {selectedCrypto.name} ({selectedCrypto.symbol})
                    </AssetOptionLabel>
                  ) : form.cryptoSelection === 'other' ? (
                    'Other — enter IDs manually'
                  ) : undefined}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {exchangeCryptos.map((crypto) => (
                  <SelectItem key={crypto.coingeckoId} value={crypto.coingeckoId}>
                    <AssetOptionLabel imageUrl={crypto.imageUrl}>
                      {crypto.name} ({crypto.symbol})
                    </AssetOptionLabel>
                  </SelectItem>
                ))}
                {isBuy && <SelectItem value="other">Other — enter IDs manually</SelectItem>}
              </SelectContent>
            </Select>
            {fieldErrors.cryptoSelection && <p className="mt-1 text-xs text-red-400">{fieldErrors.cryptoSelection}</p>}
          </div>
        </div>

        {isManualCrypto && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel htmlFor="crypto-coingecko-id">CoinGecko ID</FieldLabel>
              <Input
                id="crypto-coingecko-id"
                placeholder="e.g. bitcoin"
                value={form.coingeckoId}
                onChange={onInputChange('coingeckoId')}
                aria-invalid={!!fieldErrors.coingeckoId}
                className={`bg-background border-border ${
                  fieldErrors.coingeckoId ? 'border-red-500 focus-visible:ring-red-500' : ''
                }`}
              />
              {fieldErrors.coingeckoId && <p className="mt-1 text-xs text-red-400">{fieldErrors.coingeckoId}</p>}
            </div>
            <div>
              <FieldLabel htmlFor="crypto-coinmarketcap-id">CoinMarketCap ID</FieldLabel>
              <Input
                id="crypto-coinmarketcap-id"
                placeholder="e.g. 1"
                value={form.coinmarketcapId}
                onChange={onInputChange('coinmarketcapId')}
                aria-invalid={!!fieldErrors.coinmarketcapId}
                className={`bg-background border-border ${
                  fieldErrors.coinmarketcapId ? 'border-red-500 focus-visible:ring-red-500' : ''
                }`}
              />
              {fieldErrors.coinmarketcapId && (
                <p className="mt-1 text-xs text-red-400">{fieldErrors.coinmarketcapId}</p>
              )}
            </div>
          </div>
        )}
      </div>

      <div>
        <div className="mb-1 flex items-center gap-1">
          <FieldLabel htmlFor="crypto-quantity" className="mb-0">
            Executed Quantity
          </FieldLabel>
          <span className="text-muted-foreground inline-flex" aria-label={quantityInfo} role="img" title={quantityInfo}>
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
        <Input
          id="crypto-quantity"
          placeholder="0.00"
          type="number"
          min="0"
          step="any"
          value={form.quantity}
          onChange={onInputChange('quantity')}
          aria-invalid={!!fieldErrors.quantity}
          className={`bg-background border-border ${
            fieldErrors.quantity ? 'border-red-500 focus-visible:ring-red-500' : ''
          }`}
        />
        {fieldErrors.quantity && <p className="mt-1 text-xs text-red-400">{fieldErrors.quantity}</p>}
      </div>

      <div>
        <FieldLabel htmlFor="unit-price">
          Unit Price
          {unitPriceUnit && <span className="ml-1 font-normal">({unitPriceUnit})</span>}
        </FieldLabel>
        <Input
          id="unit-price"
          type="number"
          min="0"
          step="any"
          value={form.unitPrice}
          onChange={onInputChange('unitPrice')}
          placeholder="e.g. 1639.00"
          aria-describedby="unit-price-hint"
          aria-invalid={!!fieldErrors.unitPrice}
          className={`bg-background border-border ${
            fieldErrors.unitPrice ? 'border-red-500 focus-visible:ring-red-500' : ''
          }`}
        />
        {fieldErrors.unitPrice && <p className="mt-1 text-xs text-red-400">{fieldErrors.unitPrice}</p>}
        <p id="unit-price-hint" className="text-muted-foreground mt-1 text-xs">
          Enter the price per crypto unit shown by the exchange.
        </p>
      </div>

      <div className="border-border border-t" />

      <div className="space-y-3">
        <GroupLabel>{stablecoinSectionTitle}</GroupLabel>
        <div>
          <FieldLabel htmlFor="stablecoin-selection">Stablecoin</FieldLabel>
          <Select value={form.stablecoinSelection} onValueChange={onStablecoinChange}>
            <SelectTrigger
              id="stablecoin-selection"
              aria-label={stablecoinSectionTitle}
              aria-invalid={!!fieldErrors.stablecoinSelection}
              className={`bg-background border-border w-full ${
                fieldErrors.stablecoinSelection ? 'border-red-500 focus-visible:ring-red-500' : ''
              }`}
            >
              <SelectValue placeholder="Select a stablecoin">
                {selectedStablecoin ? (
                  <AssetOptionLabel imageUrl={selectedStablecoin.imageUrl}>{selectedStablecoin.label}</AssetOptionLabel>
                ) : form.stablecoinSelection === 'other' ? (
                  'Other — enter IDs manually'
                ) : undefined}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {stablecoinOptions.map((stablecoin) => (
                <SelectItem key={stablecoin.value} value={stablecoin.value}>
                  <AssetOptionLabel imageUrl={stablecoin.imageUrl}>{stablecoin.label}</AssetOptionLabel>
                </SelectItem>
              ))}
              <SelectItem value="other">Other — enter IDs manually</SelectItem>
            </SelectContent>
          </Select>
          {fieldErrors.stablecoinSelection && (
            <p className="mt-1 text-xs text-red-400">{fieldErrors.stablecoinSelection}</p>
          )}
        </div>

        {form.stablecoinSelection === 'other' && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel htmlFor="stablecoin-coingecko-id">CoinGecko ID</FieldLabel>
              <Input
                id="stablecoin-coingecko-id"
                placeholder="e.g. tether"
                value={form.stablecoinCoingeckoId}
                onChange={onInputChange('stablecoinCoingeckoId')}
                aria-invalid={!!fieldErrors.stablecoinCoingeckoId}
                className={`bg-background border-border ${
                  fieldErrors.stablecoinCoingeckoId ? 'border-red-500 focus-visible:ring-red-500' : ''
                }`}
              />
              {fieldErrors.stablecoinCoingeckoId && (
                <p className="mt-1 text-xs text-red-400">{fieldErrors.stablecoinCoingeckoId}</p>
              )}
            </div>
            <div>
              <FieldLabel htmlFor="stablecoin-coinmarketcap-id">CoinMarketCap ID</FieldLabel>
              <Input
                id="stablecoin-coinmarketcap-id"
                placeholder="e.g. 825"
                value={form.stablecoinCoinmarketcapId}
                onChange={onInputChange('stablecoinCoinmarketcapId')}
                aria-invalid={!!fieldErrors.stablecoinCoinmarketcapId}
                className={`bg-background border-border ${
                  fieldErrors.stablecoinCoinmarketcapId ? 'border-red-500 focus-visible:ring-red-500' : ''
                }`}
              />
              {fieldErrors.stablecoinCoinmarketcapId && (
                <p className="mt-1 text-xs text-red-400">{fieldErrors.stablecoinCoinmarketcapId}</p>
              )}
            </div>
          </div>
        )}

        <div>
          <div className="mb-1 flex items-center gap-1">
            <FieldLabel htmlFor="stablecoin-total-amount" className="mb-0">
              Total Amount (before fees)
            </FieldLabel>
            <span
              className="text-muted-foreground inline-flex"
              aria-label={totalAmountInfo}
              role="img"
              title={totalAmountInfo}
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
          <Input
            id="stablecoin-total-amount"
            placeholder="0.00"
            type="number"
            min="0"
            step="any"
            value={form.totalAmount}
            onChange={onInputChange('totalAmount')}
            aria-invalid={!!fieldErrors.totalAmount}
            className={`bg-background border-border ${
              fieldErrors.totalAmount ? 'border-red-500 focus-visible:ring-red-500' : ''
            }`}
          />
          {fieldErrors.totalAmount && <p className="mt-1 text-xs text-red-400">{fieldErrors.totalAmount}</p>}
        </div>
      </div>
    </div>
  );
}
