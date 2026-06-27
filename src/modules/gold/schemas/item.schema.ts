import { z } from 'zod';

export const addItemSchema = z.object({
  grams: z.number().positive('Grams must be positive'),
  karat: z.enum(['22k', '24k'], { message: 'Karat is required' }),
  arsPrice: z.number().positive('ARS price must be positive'),
  usdPrice: z.number().positive('USD price must be positive'),
  currency: z.enum(['ARS', 'USD'], { message: 'Currency is required' }),
  transactionType: z.enum(['BUY', 'SELL'], { message: 'Type is required' }),
  date: z.string().min(1, 'Date is required'),
  description: z.string().min(1, 'Description is required').max(64, 'Description must be at most 64 characters'),
  type: z.enum(['BAR', 'COIN'], { message: 'Aurum type is required' }),
  supplierId: z.string().min(1, 'Supplier is required'),
});

export type AddItemForm = z.infer<typeof addItemSchema>;
