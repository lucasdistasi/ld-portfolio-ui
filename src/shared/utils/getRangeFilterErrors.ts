export interface RangeFilterErrors {
  value?: string;
  date?: string;
}

export function getRangeFilterErrors(
  minValue: string,
  maxValue: string,
  fromDate: string,
  toDate: string,
  valueLabel: string,
): RangeFilterErrors {
  const errors: RangeFilterErrors = {};

  if (minValue && maxValue && Number(minValue) > Number(maxValue)) {
    errors.value = `Min ${valueLabel} must be less than or equal to max ${valueLabel}`;
  }

  if (fromDate && toDate && fromDate > toDate) {
    errors.date = 'From date must be on or before to date';
  }

  return errors;
}
