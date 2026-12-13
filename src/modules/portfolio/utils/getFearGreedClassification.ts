export function getFearGreedColor(value: number): string {
  if (value <= 24) return 'text-emerald-400';
  if (value <= 44) return 'text-lime-400';
  if (value <= 55) return 'text-yellow-400';
  if (value <= 74) return 'text-orange-400';
  return 'text-red-500';
}

export function formatFearGreedDescription(description: string | null): string {
  if (description === null) return '—';

  const normalizedDescription = description.trim().replace(/\s+/g, ' ').toLowerCase();
  if (normalizedDescription === 'extreme fear' || normalizedDescription === 'extreme greed') {
    return normalizedDescription.toUpperCase();
  }

  return normalizedDescription
    .split(' ')
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(' ');
}
