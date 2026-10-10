import { z } from 'zod';

export const addSupplierSchema = z.object({
  name: z
    .string()
    .min(1, 'Supplier name is required')
    .max(32, 'Supplier name must be at most 32 characters')
    .regex(/^(?!\s*$)[a-zA-Z0-9\s]+$/, 'Only letters, numbers, and spaces are allowed'),
});

export type AddSupplierForm = z.infer<typeof addSupplierSchema>;
