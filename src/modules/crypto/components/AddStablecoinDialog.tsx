import { useState, type ReactNode } from 'react';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/shared/shadcn/components/ui/dialog';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { useGetPlatforms } from '@/modules/crypto/hooks/useGetPlatforms';
import { STABLECOIN_OPTIONS } from './addTransactionDialog.options';

interface Props {
  open: boolean;
  onClose: () => void;
}

const STABLECOIN_CHOICES = STABLECOIN_OPTIONS.map(({ value, symbol, label, imageUrl }) => ({
  value,
  label: `${label.split(' — ')[1]} (${symbol})`,
  imageUrl,
}));
const QUANTITY_HELP = 'Total quantity owned on the selected platform.';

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

export function AddStablecoinDialog({ open, onClose }: Props) {
  const [stablecoinSelection, setStablecoinSelection] = useState('');
  const [coingeckoId, setCoingeckoId] = useState('');
  const [coinmarketcapId, setCoinmarketcapId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [platformId, setPlatformId] = useState('');
  const { data: platforms = [], isLoading, isError } = useGetPlatforms();
  const selectedStablecoin = STABLECOIN_CHOICES.find(({ value }) => value === stablecoinSelection);

  const resetForm = () => {
    setStablecoinSelection('');
    setCoingeckoId('');
    setCoinmarketcapId('');
    setQuantity('');
    setPlatformId('');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && resetForm()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Stablecoin</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 px-6 py-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="stablecoin-selection" className="text-muted-foreground text-xs">
              Stablecoin
            </label>
            <Select value={stablecoinSelection} onValueChange={setStablecoinSelection}>
              <SelectTrigger
                id="stablecoin-selection"
                aria-label="Stablecoin"
                className="bg-background border-border w-full"
              >
                <SelectValue placeholder="Select a stablecoin">
                  {selectedStablecoin ? (
                    <StablecoinOptionLabel imageUrl={selectedStablecoin.imageUrl}>
                      {selectedStablecoin.label}
                    </StablecoinOptionLabel>
                  ) : stablecoinSelection === 'other' ? (
                    'Other'
                  ) : undefined}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {STABLECOIN_CHOICES.map((stablecoin) => (
                  <SelectItem key={stablecoin.value} value={stablecoin.value}>
                    <StablecoinOptionLabel imageUrl={stablecoin.imageUrl}>{stablecoin.label}</StablecoinOptionLabel>
                  </SelectItem>
                ))}
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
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
                  value={coingeckoId}
                  onChange={(event) => setCoingeckoId(event.target.value)}
                  className="bg-background border-border"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="stablecoin-coinmarketcap-id" className="text-muted-foreground text-xs">
                  CoinMarketCap ID
                </label>
                <Input
                  id="stablecoin-coinmarketcap-id"
                  placeholder="e.g. 825"
                  value={coinmarketcapId}
                  onChange={(event) => setCoinmarketcapId(event.target.value)}
                  className="bg-background border-border"
                />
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
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              aria-describedby="stablecoin-quantity-help"
              className="bg-background border-border"
            />
            <p id="stablecoin-quantity-help" className="text-muted-foreground mt-1 text-xs">
              {QUANTITY_HELP}
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="stablecoin-platform" className="text-muted-foreground text-xs">
              Platform
            </label>
            <Select value={platformId} onValueChange={setPlatformId}>
              <SelectTrigger
                id="stablecoin-platform"
                aria-label="Platform"
                className="bg-background border-border w-full"
              >
                <SelectValue placeholder="Select a platform" />
              </SelectTrigger>
              <SelectContent>
                {isLoading ? (
                  <SelectItem value="loading" disabled>
                    Loading platforms...
                  </SelectItem>
                ) : platforms.length > 0 ? (
                  platforms.map((platform) => (
                    <SelectItem key={platform.id} value={platform.id}>
                      {platform.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="no-platforms" disabled>
                    No platforms found
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
            {isError && <p className="text-xs text-red-400">Could not load platforms.</p>}
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="ghost" className="text-muted-foreground hover:bg-accent" onClick={resetForm}>
            Cancel
          </Button>
          <Button type="button" className="bg-blue-600 text-white hover:bg-blue-700">
            Add Stablecoin
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
