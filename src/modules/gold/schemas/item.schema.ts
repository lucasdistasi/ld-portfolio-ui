import { z } from 'zod';
import { positiveDecimal } from '@/shared/schemas/positiveDecimal.ts';

export const addItemSchema = z.object({
  grams: positiveDecimal(8, 'Grams'),
  karat: z
    .number('Karat is required')
    .int()
    .refine((v) => v === 22 || v === 24, { message: 'Karat must be 22 or 24' }),
  arsPrice: positiveDecimal(14, 'ARS price'),
  usdPrice: positiveDecimal(14, 'USD price'),
  currency: z.enum(['ARS', 'USD'], { message: 'Currency is required' }),
  transactionType: z.enum(['BUY', 'SELL'], { message: 'Type is required' }),
  date: z
    .string()
    .min(1, 'Date is required')
    .pipe(z.iso.date({ error: 'Date must be a valid date in yyyy-MM-dd format' })),
  description: z.string().min(1, 'Description is required').max(64, 'Description must be at most 64 characters'),
  type: z.enum(['BAR', 'COIN'], { message: 'Aurum type is required' }),
  supplierId: z.string().min(1, 'Supplier is required').max(50, 'Supplier ID must be at most 50 characters'),
});

export type AddItemForm = z.input<typeof addItemSchema>;
