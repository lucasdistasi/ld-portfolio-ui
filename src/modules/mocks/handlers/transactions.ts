import { http, HttpResponse } from 'msw/http';
import type { CedearTransactionResponse } from '@/modules/transactions/types/responses/cedearTransactionResponse.ts';
import type { CryptoTransactionResponse } from '@/modules/transactions/types/responses/cryptoTransactionResponse.ts';
import type { GoldTransactionResponse } from '@/modules/transactions/types/responses/goldTransactionResponse.ts';
import { env } from '@/shared/config/env.ts';
import { isDateInRange } from '@/shared/utils/isDateInRange.ts';
import { createPageResponse } from '../data/utils.ts';
import { cedearTransactions, cryptoTransactions, goldTransactions, latestTransactions } from '../data/transactions.ts';

const api = env.api.transactionServiceApiBaseUrl;

function sortRows<T>(rows: T[], sortBy: string | null, sortOrder: string | null, values: Record<string, keyof T>) {
  const field = sortBy ? values[sortBy] : undefined;
  if (!field) return rows;

  const direction = sortOrder === 'ASC' ? 1 : -1;
  return [...rows].sort((first, second) => {
    const firstValue = first[field];
    const secondValue = second[field];
    const firstNumber = typeof firstValue === 'number' ? firstValue : Number(firstValue);
    const secondNumber = typeof secondValue === 'number' ? secondValue : Number(secondValue);
    if (Number.isFinite(firstNumber) && Number.isFinite(secondNumber)) {
      return (firstNumber - secondNumber) * direction;
    }
    return String(firstValue).localeCompare(String(secondValue)) * direction;
  });
}

function matchesText(value: string, search: string | null): boolean {
  return search === null || value.toLowerCase().includes(search.toLowerCase());
}

export const transactionHandlers = [
  http.get(`${api}/v1/latest-transactions`, () => HttpResponse.json(latestTransactions.slice(0, 8))),
  http.get(`${api}/v1/crypto-transactions`, ({ request }) => {
    const url = new URL(request.url);
    const ticker = url.searchParams.get('ticker');
    const name = url.searchParams.get('name');
    const transactionType = url.searchParams.get('transactionType');
    const minAmountParam = url.searchParams.get('netAmountGreaterThan');
    const maxAmountParam = url.searchParams.get('netAmountLessThan');
    const minAmount = minAmountParam === null ? undefined : Number(minAmountParam);
    const maxAmount = maxAmountParam === null ? undefined : Number(maxAmountParam);
    const exchange = url.searchParams.get('exchange');
    const fromDate = url.searchParams.get('dateFrom');
    const toDate = url.searchParams.get('dateTo');

    const filtered = cryptoTransactions.filter((transaction) => {
      const amount = Number(transaction.netAmount);

      return (
        matchesText(transaction.ticker, ticker) &&
        matchesText(transaction.name, name) &&
        (!transactionType || transaction.transactionType === transactionType) &&
        (minAmount === undefined || amount >= minAmount) &&
        (maxAmount === undefined || amount <= maxAmount) &&
        matchesText(transaction.exchange, exchange) &&
        isDateInRange(transaction.date, fromDate, toDate)
      );
    });

    const sorted = sortRows<CryptoTransactionResponse>(
      filtered,
      url.searchParams.get('sortBy'),
      url.searchParams.get('sortOrder'),
      {
        TICKER: 'ticker',
        NAME: 'name',
        TRANSACTION_TYPE: 'transactionType',
        NET_AMOUNT: 'netAmount',
        EXCHANGE: 'exchange',
        DATE: 'date',
      },
    );

    return HttpResponse.json(createPageResponse(sorted, url));
  }),
  http.get(`${api}/v1/gold-transactions/item/:itemId`, ({ params }) =>
    HttpResponse.json(goldTransactions.filter((transaction) => transaction.itemId === params.itemId)),
  ),
  http.get(`${api}/v1/gold-transactions`, ({ request }) => {
    const url = new URL(request.url);
    const currency = url.searchParams.get('currency') ?? 'USD';
    const transactionCurrency = url.searchParams.get('transactionCurrency');
    const minPriceParam = url.searchParams.get('minPrice');
    const maxPriceParam = url.searchParams.get('maxPrice');
    const minPrice = minPriceParam === null ? undefined : Number(minPriceParam);
    const maxPrice = maxPriceParam === null ? undefined : Number(maxPriceParam);
    const fromDate = url.searchParams.get('fromDate');
    const toDate = url.searchParams.get('toDate');
    const priceField = currency === 'ARS' ? 'arsPrice' : 'usdPrice';

    const filtered = goldTransactions.filter((transaction) => {
      const price = transaction[priceField];
      return (
        (!transactionCurrency || transaction.currency === transactionCurrency) &&
        (minPrice === undefined || !Number.isFinite(minPrice) || price >= minPrice) &&
        (maxPrice === undefined || !Number.isFinite(maxPrice) || price <= maxPrice) &&
        isDateInRange(transaction.date, fromDate, toDate)
      );
    });

    const sorted = sortRows<GoldTransactionResponse>(
      filtered,
      url.searchParams.get('sortBy'),
      url.searchParams.get('sortOrder'),
      {
        DATE: 'date',
        ARS_PRICE: 'arsPrice',
        USD_PRICE: 'usdPrice',
      },
    );

    return HttpResponse.json(createPageResponse(sorted, url));
  }),
  http.get(`${api}/v1/cedear-transactions`, ({ request }) => {
    const url = new URL(request.url);
    const ticker = url.searchParams.get('ticker')?.toUpperCase();
    const transactionType = url.searchParams.get('transactionType');
    const broker = url.searchParams.get('broker')?.toLowerCase();
    const fromDate = url.searchParams.get('fromDate');
    const toDate = url.searchParams.get('toDate');
    const splitAdjusted = url.searchParams.get('splitAdjusted');
    const minQuantityParam = url.searchParams.get('minQuantity');
    const maxQuantityParam = url.searchParams.get('maxQuantity');
    const minQuantity = minQuantityParam === null ? undefined : Number(minQuantityParam);
    const maxQuantity = maxQuantityParam === null ? undefined : Number(maxQuantityParam);

    const filtered = cedearTransactions.filter(
      (transaction) =>
        (!ticker || transaction.ticker.includes(ticker)) &&
        (!transactionType || transaction.transactionType === transactionType) &&
        (!broker || transaction.broker.toLowerCase().includes(broker)) &&
        (!splitAdjusted || transaction.splitAdjusted === (splitAdjusted === 'true')) &&
        (minQuantity === undefined || !Number.isFinite(minQuantity) || transaction.quantity >= minQuantity) &&
        (maxQuantity === undefined || !Number.isFinite(maxQuantity) || transaction.quantity <= maxQuantity) &&
        isDateInRange(transaction.date, fromDate, toDate),
    );

    const sorted = sortRows<CedearTransactionResponse>(
      filtered,
      url.searchParams.get('sortBy'),
      url.searchParams.get('sortOrder'),
      {
        TICKER: 'ticker',
        QUANTITY: 'quantity',
        ARS_COST_BASIS: 'arsCostBasis',
        USD_COST_BASIS: 'usdCostBasis',
        BROKER: 'broker',
        DATE: 'date',
      },
    );

    return HttpResponse.json(createPageResponse(sorted, url));
  }),
];
