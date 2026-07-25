import { z } from 'zod';

const tickerPattern = /^[A-Za-z0-9.-]+$/;

const positiveDecimal = (integer: number, label: string) =>
  z
    .string()
    .regex(
      new RegExp(`^\\d{1,${integer}}(\\.\\d{1,2})?$`),
      `${label} must be positive with at most ${integer} digits and 2 decimals`,
    );

const positiveInteger = z.string().regex(/^\d+$/, 'Quantity must be a positive whole number');

export const taxEntrySchema = z.object({
  name: z.string().min(1, 'Tax name is required'),
  amount: positiveDecimal(12, 'Tax amount'),
});

export const transactionSchema = z.object({
  ticker: z
    .string()
    .min(1, 'Ticker is required')
    .max(12, 'Ticker must be at most 12 characters')
    .regex(tickerPattern, 'Ticker must contain only letters, numbers, dots or dashes'),
  quantity: positiveInteger,
  type: z.enum(['BUY', 'SELL'], { message: 'Transaction type is required' }),
  subtotal: positiveDecimal(12, 'Subtotal'),
  taxes: z.array(taxEntrySchema).optional(),
  brokerId: z.string().min(1, 'Broker is required'),
  date: z
    .string()
    .min(1, 'Date is required')
    .refine(
      (val) => {
        const d = new Date(val);
        return !isNaN(d.getTime()) && d <= new Date();
      },
      { message: 'Date cannot be in the future' },
    ),
});

export type TransactionForm = z.input<typeof transactionSchema>;
