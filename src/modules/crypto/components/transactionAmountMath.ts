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

/**
 * Subtracts non-negative decimal strings without converting them to floating-point numbers.
 * Returns null for invalid values or when the subtraction would be negative.
 */
export function subtractDecimalStrings(grossAmount: string, feeAmount: string): string | null {
  const gross = parseDecimal(grossAmount);
  const fee = parseDecimal(feeAmount);
  if (!gross || !fee) return null;

  const scale = Math.max(gross.scale, fee.scale);
  const grossCoefficient = gross.coefficient * 10n ** BigInt(scale - gross.scale);
  const feeCoefficient = fee.coefficient * 10n ** BigInt(scale - fee.scale);
  const receivedCoefficient = grossCoefficient - feeCoefficient;
  if (receivedCoefficient < 0n) return null;

  if (scale === 0) return receivedCoefficient.toString();

  const digits = receivedCoefficient.toString().padStart(scale + 1, '0');
  const whole = digits.slice(0, -scale);
  const fraction = digits.slice(-scale).replace(/0+$/, '');
  return fraction ? `${whole}.${fraction}` : whole;
}
