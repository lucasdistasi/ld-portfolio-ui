import { z } from 'zod';

const numberString = (integer: number, label: string) =>
  z
    .string()
    .regex(
      new RegExp(`^\\d{1,${integer}}(\\.\\d{1,2})?$`),
      `${label} must be positive with at most ${integer} digits and 2 decimals`,
    );

export const addItemSchema = z.object({
  grams: numberString(8, 'Grams'),
  karat: z
    .number('Karat is required')
    .int()
    .refine((v) => v === 22 || v === 24, { message: 'Karat must be 22 or 24' }),
  arsPrice: numberString(14, 'ARS price'),
  usdPrice: numberString(14, 'USD price'),
  currency: z.enum(['ARS', 'USD'], { message: 'Currency is required' }),
  transactionType: z.enum(['BUY', 'SELL'], { message: 'Type is required' }),
  date: z.string().min(1, 'Date is required'),
  description: z.string().min(1, 'Description is required').max(64, 'Description must be at most 64 characters'),
  type: z.enum(['BAR', 'COIN'], { message: 'Aurum type is required' }),
  supplierId: z.string().min(1, 'Supplier is required').max(50, 'Supplier ID must be at most 50 characters'),
});

export type AddItemForm = z.input<typeof addItemSchema>;
