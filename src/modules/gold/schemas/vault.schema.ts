import { z } from 'zod';

export const addVaultSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Vault name is required')
    .max(64, 'Vault name must be at most 64 characters')
    .regex(/^[a-zA-Z0-9 ]+$/, 'Only letters, numbers, and spaces are allowed'),
});

export type AddVaultForm = z.input<typeof addVaultSchema>;
