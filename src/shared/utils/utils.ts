const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function isValidDatePart(datePart: string, parsedDate: Date): boolean {
  if (Number.isNaN(parsedDate.getTime())) {
    return false;
  }

  const isoDateParts = ISO_DATE_PATTERN.exec(datePart);

  if (!isoDateParts) {
    return true;
  }

  const [, year, month, day] = isoDateParts;
  return (
    parsedDate.getFullYear() === Number(year) &&
    parsedDate.getMonth() === Number(month) - 1 &&
    parsedDate.getDate() === Number(day)
  );
}

export function formatDate(date: string): string {
  const [datePart] = date.split(' ');
  const parsed = new Date(`${datePart}T00:00:00`);

  if (!isValidDatePart(datePart, parsed)) {
    return date;
  }

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
