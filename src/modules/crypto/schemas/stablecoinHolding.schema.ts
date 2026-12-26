import { z } from 'zod';
import { STABLECOIN_OPTIONS } from '../components/addTransactionDialog.options';

const MAX_SAFE_INTEGER_BIGINT = BigInt(Number.MAX_SAFE_INTEGER);

export function createStablecoinHoldingSchema(stablecoinSelections = STABLECOIN_OPTIONS.map(({ value }) => value)) {
  return z
    .object({
      stablecoinSelection: z
        .string()
        .refine((value) => value === 'other' || stablecoinSelections.includes(value), 'Select a stablecoin.'),
      coingeckoId: z.string(),
      coinmarketcapId: z.string(),
      quantity: z.string(),
      platformId: z.string().min(1, 'Select a platform.'),
    })
    .superRefine((form, context) => {
      if (form.stablecoinSelection === 'other') {
        const coingeckoId = form.coingeckoId.trim();
        if (!coingeckoId) {
          context.addIssue({
            code: 'custom',
            path: ['coingeckoId'],
            message: 'CoinGecko ID cannot be null or blank',
          });
        } else if (coingeckoId.length > 255) {
          context.addIssue({
            code: 'custom',
            path: ['coingeckoId'],
            message: 'CoinGecko ID must be at most 255 characters',
          });
        }

        const coinmarketcapId = form.coinmarketcapId.trim();
        if (!coinmarketcapId) {
          context.addIssue({
            code: 'custom',
            path: ['coinmarketcapId'],
            message: 'CoinMarketCap ID cannot be null',
          });
        } else if (!/^\d+$/.test(coinmarketcapId) || BigInt(coinmarketcapId) <= 0n) {
          context.addIssue({
            code: 'custom',
            path: ['coinmarketcapId'],
            message: 'CoinMarketCap ID must be a positive number',
          });
        } else if (BigInt(coinmarketcapId) > MAX_SAFE_INTEGER_BIGINT) {
          context.addIssue({
            code: 'custom',
            path: ['coinmarketcapId'],
            message: 'CoinMarketCap ID is too large to submit safely',
          });
        }
      }

      const quantity = form.quantity.trim();
      if (!quantity) {
        context.addIssue({
          code: 'custom',
          path: ['quantity'],
          message: 'Quantity cannot be null',
        });
        return;
      }

      if (!/^-?\d+(?:\.\d+)?$/.test(quantity)) {
        context.addIssue({
          code: 'custom',
          path: ['quantity'],
          message: 'Quantity must be a valid number',
        });
        return;
      }

      if (Number(quantity) <= 0) {
        context.addIssue({
          code: 'custom',
          path: ['quantity'],
          message: 'Quantity must be greater than zero',
        });
      }

      const [integerPart, fractionalPart = ''] = quantity.replace(/^-/, '').split('.');
      const integerDigits = (integerPart.replace(/^0+/, '') || '0').length;
      if (integerDigits > 20 || fractionalPart.length > 18) {
        context.addIssue({
          code: 'custom',
          path: ['quantity'],
          message: 'Quantity must have at most 20 integer digits and 18 fraction digits',
        });
      }
    });
}

export const stablecoinHoldingSchema = createStablecoinHoldingSchema();

export type StablecoinHoldingForm = z.infer<typeof stablecoinHoldingSchema>;
