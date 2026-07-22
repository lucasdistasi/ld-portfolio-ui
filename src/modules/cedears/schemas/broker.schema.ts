import { z } from 'zod';

export const addBrokerSchema = z.object({
  name: z
    .string()
    .min(1, 'Broker name is required')
    .max(32, 'Broker name must be at most 32 characters')
    .regex(/^(?!\s*$)[a-zA-Z0-9\s]+$/, 'Only letters, numbers, and spaces are allowed'),
});

export type AddBrokerForm = z.infer<typeof addBrokerSchema>;
