import type { PlatformResponse } from '@/modules/crypto/types/responses/platformResponse.ts';

export const cryptoPlatforms: PlatformResponse[] = [
  {
    id: '3f1d4e8a-4b2c-4d9e-9f3a-1c2b3d4e5f60',
    name: 'Binance',
    type: 'CEX',
  },
  {
    id: '8a2c6f10-7d3e-4b91-a5c8-2f6e9d1b4a73',
    name: 'Coinbase',
    type: 'CEX',
  },
  {
    id: 'c5e9a2d4-1b7f-4a63-8d0c-6f3b2e9a1d85',
    name: 'Uniswap',
    type: 'DEX',
  },
  {
    id: '1d7b3f9a-6c2e-48d5-b1a4-9e8f0c3d7a62',
    name: 'MetaMask',
    type: 'HOT_WALLET',
  },
  {
    id: 'a4f8c2e6-9d1b-47a3-8c5f-2e6d0b9a1f74',
    name: 'Ledger',
    type: 'COLD_WALLET',
  },
];
