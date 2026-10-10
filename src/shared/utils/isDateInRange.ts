export function isDateInRange(date: string, fromDate?: string | null, toDate?: string | null): boolean {
  const dateOnly = date.slice(0, 10);
  return (!fromDate || dateOnly >= fromDate) && (!toDate || dateOnly <= toDate);
}
