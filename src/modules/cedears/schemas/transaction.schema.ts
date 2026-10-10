import { z } from 'zod';
import { positiveDecimal, positiveInteger } from '@/shared/schemas/positiveDecimal.ts';

const tickerPattern = /^[A-Za-z0-9.-]+$/;
const localDateTimePattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

function isValidLocalDateTime(value: string): boolean {
  if (!localDateTimePattern.test(value)) return false;

  const parsedAsUtc = new Date(`${value}:00.000Z`);
  return !Number.isNaN(parsedAsUtc.getTime()) && parsedAsUtc.toISOString().slice(0, 16) === value;
}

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
  quantity: positiveInteger('Quantity'),
  type: z.enum(['BUY', 'SELL'], { message: 'Transaction type is required' }),
  subtotal: positiveDecimal(12, 'Subtotal'),
  taxes: z.array(taxEntrySchema).optional(),
  brokerId: z.string().min(1, 'Broker is required'),
  date: z
    .string()
    .min(1, 'Date is required')
    .refine(isValidLocalDateTime, { message: 'Date and time must be valid' })
    .refine(
      (val) => {
        const d = new Date(val);
        return !isValidLocalDateTime(val) || d <= new Date();
      },
      { message: 'Date cannot be in the future' },
    ),
});

export type TransactionForm = z.input<typeof transactionSchema>;
