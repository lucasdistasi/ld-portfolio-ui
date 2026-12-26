import { http, HttpResponse } from 'msw/http';
import { env } from '@/shared/config/env.ts';
import type { GoldTransactionRequest } from '@/modules/gold/types/requests/goldItemRequest.ts';
import {
  createGoldBalanceHistory,
  goldBalanceByType,
  goldItems,
  goldVaults,
  totalGoldBalance,
  troyOuncePrice,
} from '../data/gold.ts';
import { createPageResponse, getHistoryDates } from '../data/utils.ts';

const aurumApi = env.api.aurumBalanceTrackerApiBaseUrl;
const goldApi = env.api.goldServiceApiBaseUrl;

export const goldHandlers = [
  http.post(`${aurumApi}/v1/aurum`, async ({ request }) => {
    const transaction = (await request.json()) as GoldTransactionRequest;
    const vault = goldVaults.find(({ id }) => id === transaction.vaultId);
    const createdItem = {
      id: crypto.randomUUID(),
      price: transaction.usdPrice.toFixed(2),
      grams: transaction.grams.toFixed(2),
      karat: transaction.karat,
      type: transaction.type,
      description: transaction.description,
      supplier: transaction.supplier,
      vault: vault ?? { id: transaction.vaultId, name: '' },
    };

    return HttpResponse.json(createdItem, { status: 201 });
  }),
  http.get(`${aurumApi}/v1/aurum`, ({ request }) =>
    HttpResponse.json(createPageResponse(goldItems, new URL(request.url))),
  ),
  http.get(`${aurumApi}/v1/aurum/:id`, ({ params }) => {
    const item = goldItems.find((goldItem) => goldItem.id === params.id);
    return item
      ? HttpResponse.json(item)
      : HttpResponse.json(
          {
            title: 'Gold item not found',
            status: 404,
          },
          {
            status: 404,
          },
        );
  }),
  http.get(`${aurumApi}/v1/vaults`, () => HttpResponse.json(goldVaults)),
  http.post(`${aurumApi}/v1/vaults`, async ({ request }) => {
    const { name } = (await request.json()) as { name: string };
    const vault = { id: crypto.randomUUID(), name: name.trim().toUpperCase() };
    return HttpResponse.json(vault, { status: 201 });
  }),
  http.get(`${aurumApi}/v1/total-balance`, () => HttpResponse.json(totalGoldBalance)),
  http.get(`${aurumApi}/v1/insights/balance-by-type`, () => HttpResponse.json(goldBalanceByType)),
  http.get(`${aurumApi}/v1/balances/history`, ({ request }) => {
    const dates = getHistoryDates(new URL(request.url).searchParams.get('dateRange'));
    return HttpResponse.json(createGoldBalanceHistory(dates));
  }),
  http.get(`${goldApi}/v1/gold/troy-ounce`, () => HttpResponse.json(troyOuncePrice)),
];
