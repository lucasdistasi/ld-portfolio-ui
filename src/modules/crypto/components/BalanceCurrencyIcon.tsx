import { CRYPTO_IMAGES } from '../constants/cryptoImages';

export function BalanceCurrencyIcon({ currency }: { currency: 'USD' | 'BTC' }) {
  const imageUrl = currency === 'USD' ? CRYPTO_IMAGES.tether : CRYPTO_IMAGES.bitcoin;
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
