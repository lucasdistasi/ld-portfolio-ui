export function formatDate(date: string): string {
  const [datePart] = date.split(' ');
  const parsed = new Date(`${datePart}T00:00:00`);

  if (isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
