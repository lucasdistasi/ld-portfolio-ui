export interface FearGreedCardProps {
  title: string;
  source: string;
  value: number;
}

export interface FearGreedComparisonCardProps {
  title: string;
  indexes: {
    source: string;
    value: number;
  }[];
}
