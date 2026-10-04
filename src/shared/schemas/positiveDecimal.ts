import { z } from 'zod';

const decimalPattern = (integer: number) => new RegExp(`^\\d{1,${integer}}(\\.\\d{1,2})?$`);

const integerPattern = /^\d+$/;

const isPositiveNumber = (value: string) => Number(value) > 0 && Number.isFinite(Number(value));

export const positiveDecimal = (integer: number, label: string) =>
  z
    .string()
    .regex(decimalPattern(integer), `${label} must be positive with at most ${integer} digits and 2 decimals`)
    .refine(isPositiveNumber, { message: `${label} must be greater than zero` });

export const positiveInteger = (label: string) =>
  z
    .string()
    .regex(integerPattern, `${label} must be a positive whole number`)
    .refine(isPositiveNumber, { message: `${label} must be greater than zero` });
