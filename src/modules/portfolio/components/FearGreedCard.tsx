import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/shadcn/components/ui/card';
import type { FearGreedCardProps } from '../types/FearGreedCardProps';

function getClassification(value: number): { label: string; color: string } {
  if (value === 0) return { label: 'Unknown', color: 'text-gray-400' };
  if (value <= 24) return { label: 'Extreme Fear', color: 'text-emerald-400' };
  if (value <= 44) return { label: 'Fear', color: 'text-lime-400' };
  if (value <= 55) return { label: 'Neutral', color: 'text-yellow-400' };
  if (value <= 74) return { label: 'Greed', color: 'text-orange-400' };
  return { label: 'Extreme Greed', color: 'text-red-500' };
}

export function FearGreedCard({ title, value }: FearGreedCardProps) {
  const { label, color } = getClassification(value);

  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center py-6 gap-2">
        <span className={`text-7xl font-bold tabular-nums ${color}`}>
          {value}
        </span>
        <span className={`text-base font-semibold ${color}`}>{label}</span>
      </CardContent>
    </Card>
  );
}
