import type { AurumResponse } from '@/modules/gold/types/responses/aurumResponse.ts';
import type { VaultResponse } from '@/modules/gold/types/responses/vaultResponse.ts';
import type { BalanceByTypeResponse } from '@/modules/gold/types/responses/balanceByTypeResponse.ts';
import type { HistoricalBalanceResponse } from '@/modules/gold/types/responses/historicalBalanceResponse.ts';
import type { TotalBalanceResponse } from '@/modules/gold/types/responses/totalBalanceResponse.ts';
import type { TroyOuncePriceResponse } from '@/modules/gold/types/responses/troyOuncePriceResponse.ts';
import { goldTransactionSeeds } from './goldTransactionSeeds.ts';
import { marketSnapshot } from './marketSnapshot.ts';

export const goldVaults: VaultResponse[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'HOME SAFE',
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    name: 'BANK VAULT',
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    name: 'SAFE DEPOSIT BOX',
  },
  {
    id: '00000000-0000-4000-8000-000000000004',
    name: 'FAMILY VAULT',
  },
];

const itemSeeds = [
  {
    id: 'gold-001',
    grams: 10,
    karat: 24,
    type: 'BAR',
    description: 'Gold bar — 10 g',
    vaultId: '00000000-0000-4000-8000-000000000001',
    supplier: 'Casa de Moneda',
  },
  {
    id: 'gold-002',
    grams: 20,
    karat: 24,
    type: 'BAR',
    description: 'Gold bar — 20 g',
    vaultId: '00000000-0000-4000-8000-000000000001',
    supplier: 'Casa de Moneda',
  },
  {
    id: 'gold-003',
    grams: 50,
    karat: 24,
    type: 'BAR',
    description: 'Gold bar — 50 g',
    vaultId: '00000000-0000-4000-8000-000000000002',
    supplier: 'Banco Ciudad',
  },
  {
    id: 'gold-004',
    grams: 5,
    karat: 24,
    type: 'BAR',
    description: 'Gold bar — 5 g',
    vaultId: '00000000-0000-4000-8000-000000000001',
    supplier: 'Casa de Moneda',
  },
  {
    id: 'gold-005',
    grams: 2,
    karat: 24,
    type: 'BAR',
    description: 'Gold bar — 2 g',
    vaultId: '00000000-0000-4000-8000-000000000003',
    supplier: 'Buenos Aires Bullion',
  },
  {
    id: 'gold-006',
    grams: 31.1,
    karat: 22,
    type: 'COIN',
    description: '1 oz gold coin',
    vaultId: '00000000-0000-4000-8000-000000000002',
    supplier: 'Banco Ciudad',
  },
  {
    id: 'gold-007',
    grams: 15.55,
    karat: 22,
    type: 'COIN',
    description: '1/2 oz gold coin',
    vaultId: '00000000-0000-4000-8000-000000000002',
    supplier: 'Banco Ciudad',
  },
  {
    id: 'gold-008',
    grams: 7.78,
    karat: 22,
    type: 'COIN',
    description: '1/4 oz gold coin',
    vaultId: '00000000-0000-4000-8000-000000000002',
    supplier: 'Banco Ciudad',
  },
  {
    id: 'gold-009',
    grams: 8.5,
    karat: 22,
    type: 'COIN',
    description: 'Sovereign gold coin',
    vaultId: '00000000-0000-4000-8000-000000000003',
    supplier: 'Buenos Aires Bullion',
  },
  {
    id: 'gold-010',
    grams: 3.11,
    karat: 22,
    type: 'COIN',
    description: '1/10 oz gold coin',
    vaultId: '00000000-0000-4000-8000-000000000004',
    supplier: 'Metales del Plata',
  },
  {
    id: 'gold-011',
    grams: 1,
    karat: 22,
    type: 'COIN',
    description: 'Fractional gold coin',
    vaultId: '00000000-0000-4000-8000-000000000004',
    supplier: 'Metales del Plata',
  },
  {
    id: 'gold-012',
    grams: 10,
    karat: 24,
    type: 'COIN',
    description: '10 g bullion coin',
    vaultId: '00000000-0000-4000-8000-000000000003',
    supplier: 'Buenos Aires Bullion',
  },
] as const;

const vaultById = new Map(goldVaults.map((vault) => [vault.id, vault]));
const goldPricePerGram = marketSnapshot.gold.pricePerTroyOunceUsd / 31.1035;
const transactionByItemId = new Map(goldTransactionSeeds.map((transaction) => [transaction.itemId, transaction]));
const itemsWithoutUnrealizedPnl = new Set(['gold-010', 'gold-011', 'gold-012']);

export const goldItems: AurumResponse[] = itemSeeds.map((item) => {
  const currentPrice = Number((item.grams * goldPricePerGram * (item.karat / 24)).toFixed(2));
  const transaction = transactionByItemId.get(item.id)!;
  const netUnrealizedPnl = currentPrice - transaction.usdPrice;

  return {
    id: item.id,
    price: currentPrice.toFixed(2),
    grams: item.grams.toFixed(2),
    karat: item.karat,
    type: item.type,
    description: item.description,
    supplier: item.supplier,
    vault: vaultById.get(item.vaultId)!,
    unrealizedPnl: itemsWithoutUnrealizedPnl.has(item.id)
      ? null
      : {
          netUnrealizedPnl: netUnrealizedPnl.toFixed(2),
          percentageUnrealizedPnl: ((netUnrealizedPnl / transaction.usdPrice) * 100).toFixed(4),
        },
  };
});

export const mockGoldBalance = goldItems.reduce((sum, item) => sum + Number(item.price), 0);
const barsBalance = goldItems.filter((item) => item.type === 'BAR').reduce((sum, item) => sum + Number(item.price), 0);
const coinsBalance = goldItems
  .filter((item) => item.type === 'COIN')
  .reduce((sum, item) => sum + Number(item.price), 0);

export const totalGoldBalance = {
  balance: mockGoldBalance.toFixed(2),
  netChange24h: (mockGoldBalance * (marketSnapshot.gold.percentageChange / 100)).toFixed(2),
  percentChange24h: marketSnapshot.gold.percentageChange,
} satisfies TotalBalanceResponse;

export const goldBalanceByType = {
  totalBalance: mockGoldBalance.toFixed(2),
  barsBalance: barsBalance.toFixed(2),
  barsPercentage: ((barsBalance / mockGoldBalance) * 100).toFixed(2),
  coinsBalance: coinsBalance.toFixed(2),
  coinsPercentage: ((coinsBalance / mockGoldBalance) * 100).toFixed(2),
} satisfies BalanceByTypeResponse;

export const troyOuncePrice = {
  price: marketSnapshot.gold.pricePerTroyOunceUsd,
  netChange: marketSnapshot.gold.netChangeUsd,
  percentageChange: marketSnapshot.gold.percentageChange,
} satisfies TroyOuncePriceResponse;

export function createGoldBalanceHistory(dates: string[]): HistoricalBalanceResponse {
  return {
    balances: dates.map((date, index) => {
      const progress = dates.length <= 1 ? 1 : index / (dates.length - 1);
      const balance = index === dates.length - 1 ? mockGoldBalance : mockGoldBalance * (0.84 + progress * 0.16);
      return {
        date,
        balance: balance.toFixed(2),
      };
    }),
    percentageChange: 19.05,
    absoluteChange: (mockGoldBalance - mockGoldBalance / 1.1905).toFixed(2),
  };
}
