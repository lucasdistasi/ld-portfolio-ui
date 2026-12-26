import { STABLECOIN_OPTIONS } from './addTransactionDialog.options';

const TETHER_IMAGE_URL =
  STABLECOIN_OPTIONS.find(({ value }) => value === 'usdt')?.imageUrl ?? '/crypto-placeholder.svg';
const BITCOIN_IMAGE_URL = 'https://coin-images.coingecko.com/coins/images/1/large/bitcoin.png?1696501400';

export function BalanceCurrencyIcon({ currency }: { currency: 'USD' | 'BTC' }) {
  const imageUrl = currency === 'USD' ? TETHER_IMAGE_URL : BITCOIN_IMAGE_URL;
  const alt = currency === 'USD' ? 'Tether' : 'Bitcoin';

  return (
    <img
      src={imageUrl}
      alt={alt}
      className="size-5 shrink-0 rounded-full object-contain"
      onError={(event) => {
        event.currentTarget.onerror = null;
        event.currentTarget.src = '/crypto-placeholder.svg';
      }}
    />
  );
}
