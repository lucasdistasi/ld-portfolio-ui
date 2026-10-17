export type PlatformType = 'CEX' | 'DEX' | 'HOT WALLET' | 'COLD WALLET';

export interface PlatformRequest {
  name: string;
  type: PlatformType;
}
