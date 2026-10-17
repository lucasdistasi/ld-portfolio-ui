import { z } from 'zod';

export const addPlatformSchema = z.object({
  name: z
    .string()
    .min(1, 'Name is required.')
    .max(64, 'Name must be 64 characters or fewer.')
    .regex(/^[A-Za-z0-9 ]+$/, 'Use letters, numbers, and spaces only.')
    .refine((name) => name.trim().length > 0, 'Name cannot be blank.'),
});

export type AddPlatformForm = z.infer<typeof addPlatformSchema>;
