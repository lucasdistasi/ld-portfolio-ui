const DECIMAL_PATTERN = /^-?(?:\d+(?:\.\d*)?|\.\d+)$/;
const MAX_INTEGER_DIGITS = 20;
const MAX_FRACTION_DIGITS = 18;

export function getGoalTargetQuantityError(value: string): string | null {
  const targetQuantity = value.trim();
  if (!targetQuantity || !DECIMAL_PATTERN.test(targetQuantity)) {
    return 'Enter a valid goal quantity.';
  }

  const unsignedQuantity = targetQuantity.startsWith('-') ? targetQuantity.slice(1) : targetQuantity;
  const [integerPart = '', fractionPart = ''] = unsignedQuantity.split('.');
  const significantIntegerDigits = integerPart.replace(/^0+/, '').length;

  if (significantIntegerDigits > MAX_INTEGER_DIGITS || fractionPart.length > MAX_FRACTION_DIGITS) {
    return 'Goal quantity must have at most 20 integer digits and 18 decimal places.';
  }

  if (targetQuantity.startsWith('-') || !/[1-9]/.test(unsignedQuantity)) {
    return 'Goal quantity must be greater than zero.';
  }

  return null;
}
