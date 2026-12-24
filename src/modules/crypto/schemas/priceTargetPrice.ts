const DECIMAL_PATTERN = /^-?(?:\d+(?:\.\d*)?|\.\d+)$/;
const MAX_INTEGER_DIGITS = 20;
const MAX_FRACTION_DIGITS = 18;

export function getPriceTargetPriceError(value: string): string | null {
  const targetPrice = value.trim();
  if (!targetPrice || !DECIMAL_PATTERN.test(targetPrice)) {
    return 'Enter a valid target price.';
  }

  const unsignedPrice = targetPrice.startsWith('-') ? targetPrice.slice(1) : targetPrice;
  const [integerPart = '', fractionPart = ''] = unsignedPrice.split('.');
  const significantIntegerDigits = integerPart.replace(/^0+/, '').length;

  if (significantIntegerDigits > MAX_INTEGER_DIGITS || fractionPart.length > MAX_FRACTION_DIGITS) {
    return 'Target price must have at most 20 integer digits and 18 decimal places.';
  }

  if (targetPrice.startsWith('-') || !/[1-9]/.test(unsignedPrice)) {
    return 'Target price must be greater than zero.';
  }

  return null;
}
