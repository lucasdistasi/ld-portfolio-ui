export function getFearGreedClassification(value: number): { label: string; color: string } {
  if (value === 0) return { label: 'Unknown', color: 'text-gray-400' };
  if (value <= 24) return { label: 'Extreme Fear', color: 'text-emerald-400' };
  if (value <= 44) return { label: 'Fear', color: 'text-lime-400' };
  if (value <= 55) return { label: 'Neutral', color: 'text-yellow-400' };
  if (value <= 74) return { label: 'Greed', color: 'text-orange-400' };
  return { label: 'Extreme Greed', color: 'text-red-500' };
}
