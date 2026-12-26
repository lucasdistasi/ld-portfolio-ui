interface DecimalParts {
  coefficient: bigint;
  scale: number;
}

function parseDecimal(value: string): DecimalParts | null {
  const match = /^(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(value.trim());
  if (!match || (!match[1] && !match[2])) return null;

  const exponent = Number(match[3] ?? 0);
  if (!Number.isSafeInteger(exponent) || Math.abs(exponent) > 1000) return null;

  const whole = match[1] || '0';
  const fraction = match[2] ?? '';
  let coefficient = BigInt(`${whole}${fraction}` || '0');
  let scale = fraction.length - exponent;

  if (scale < 0) {
    coefficient *= 10n ** BigInt(-scale);
    scale = 0;
  }

  return { coefficient, scale };
}

function alignDecimals(left: DecimalParts, right: DecimalParts) {
  const scale = Math.max(left.scale, right.scale);

  return {
    scale,
    leftCoefficient: left.coefficient * 10n ** BigInt(scale - left.scale),
    rightCoefficient: right.coefficient * 10n ** BigInt(scale - right.scale),
  };
}

function formatDecimal(coefficient: bigint, scale: number): string {
  if (scale === 0) return coefficient.toString();

  const digits = coefficient.toString().padStart(scale + 1, '0');
  const whole = digits.slice(0, -scale);
  const fraction = digits.slice(-scale).replace(/0+$/, '');
  return fraction ? `${whole}.${fraction}` : whole;
}

export function isPositiveDecimalWithinPrecision(value: string): boolean {
  const decimal = parseDecimal(value);
  if (!decimal || decimal.coefficient <= 0n) return false;

  const precision = decimal.coefficient.toString().length;
  const integerDigits = Math.max(precision - decimal.scale, 0);
  return integerDigits <= 20 && decimal.scale <= 18;
}

export function compareDecimalStrings(leftAmount: string, rightAmount: string): -1 | 0 | 1 | null {
  const left = parseDecimal(leftAmount);
  const right = parseDecimal(rightAmount);
  if (!left || !right) return null;

  const { leftCoefficient, rightCoefficient } = alignDecimals(left, right);
  if (leftCoefficient < rightCoefficient) return -1;
  if (leftCoefficient > rightCoefficient) return 1;
  return 0;
}

export function addDecimalStrings(leftAmount: string, rightAmount: string): string | null {
  const left = parseDecimal(leftAmount);
  const right = parseDecimal(rightAmount);
  if (!left || !right) return null;

  const { scale, leftCoefficient, rightCoefficient } = alignDecimals(left, right);
  return formatDecimal(leftCoefficient + rightCoefficient, scale);
}

/**
 * Subtracts non-negative decimal strings without converting them to floating-point numbers.
 * Returns null for invalid values or when the subtraction would be negative.
 */
export function subtractDecimalStrings(grossAmount: string, feeAmount: string): string | null {
  const gross = parseDecimal(grossAmount);
  const fee = parseDecimal(feeAmount);
  if (!gross || !fee) return null;

  const { scale, leftCoefficient, rightCoefficient } = alignDecimals(gross, fee);
  const receivedCoefficient = leftCoefficient - rightCoefficient;
  if (receivedCoefficient < 0n) return null;
  return formatDecimal(receivedCoefficient, scale);
}
