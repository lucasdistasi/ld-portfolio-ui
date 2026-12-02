export type PlatformType = 'CEX' | 'DEX' | 'HOT_WALLET' | 'COLD_WALLET';

export interface PlatformRequest {
  name: string;
  type: PlatformType;
}
