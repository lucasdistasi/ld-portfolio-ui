import { z } from 'zod';
import { getGoalTargetQuantityError } from './goalTargetQuantity';

const MAX_SAFE_INTEGER_BIGINT = BigInt(Number.MAX_SAFE_INTEGER);

const coinMarketCapIdSchema = z
  .string()
  .trim()
  .superRefine((value, context) => {
    if (!/^\d+$/.test(value)) {
      context.addIssue({
        code: 'custom',
        message: 'Enter a positive integer CoinMarketCap ID.',
      });
      return;
    }

    const coinMarketCapId = BigInt(value);
    if (coinMarketCapId <= 0n) {
      context.addIssue({
        code: 'custom',
        message: 'CoinMarketCap ID must be greater than zero.',
      });
    } else if (coinMarketCapId > MAX_SAFE_INTEGER_BIGINT) {
      context.addIssue({
        code: 'custom',
        message: 'CoinMarketCap ID is too large to submit safely.',
      });
    }
  });

export const createCryptoGoalSchema = z.object({
  coinGeckoId: z
    .string()
    .trim()
    .min(1, 'CoinGecko ID is required.')
    .max(255, 'CoinGecko ID must be 255 characters or fewer.'),
  coinMarketCapId: coinMarketCapIdSchema,
  targetQuantity: z.string().superRefine((value, context) => {
    const error = getGoalTargetQuantityError(value);
    if (error) {
      context.addIssue({
        code: 'custom',
        message: error,
      });
    }
  }),
});

export type CreateCryptoGoalForm = z.infer<typeof createCryptoGoalSchema>;
