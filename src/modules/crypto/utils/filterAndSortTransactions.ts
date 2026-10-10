import type { SortDir, Transaction, TransactionSortField, TransactionType } from '@/modules/crypto/types/transaction';
import { isDateInRange } from '@/shared/utils/isDateInRange';

export interface TransactionFilters {
  ticker: string;
  name: string;
  type: TransactionType | 'ALL';
  amountMin: string;
  amountMax: string;
  exchange: string;
  dateFrom: string;
  dateTo: string;
}

export interface TransactionSort {
  field: TransactionSortField;
  dir: SortDir;
}

export function filterAndSortTransactions(
  transactions: Transaction[],
  filters: TransactionFilters,
  sort: TransactionSort,
): Transaction[] {
  const normalizedTicker = filters.ticker.toLowerCase();
  const normalizedName = filters.name.toLowerCase();
  const normalizedExchange = filters.exchange.toLowerCase();

  return transactions
    .filter((transaction) => {
      if (normalizedTicker && !transaction.ticker.toLowerCase().includes(normalizedTicker)) return false;
      if (normalizedName && !transaction.name.toLowerCase().includes(normalizedName)) return false;
      if (filters.type !== 'ALL' && transaction.type !== filters.type) return false;
      if (filters.amountMin && transaction.netAmount < parseFloat(filters.amountMin)) return false;
      if (filters.amountMax && transaction.netAmount > parseFloat(filters.amountMax)) return false;
      if (normalizedExchange && !transaction.exchange.toLowerCase().includes(normalizedExchange)) return false;
      return isDateInRange(transaction.date, filters.dateFrom, filters.dateTo);
    })
    .sort((first, second) => {
      const direction = sort.dir === 'asc' ? 1 : -1;

      switch (sort.field) {
        case 'ticker':
          return first.ticker.localeCompare(second.ticker) * direction;
        case 'name':
          return first.name.localeCompare(second.name) * direction;
        case 'type':
          return first.type.localeCompare(second.type) * direction;
        case 'exchange':
          return first.exchange.localeCompare(second.exchange) * direction;
        case 'date':
          return first.date.localeCompare(second.date) * direction;
        case 'netAmount':
          return (first.netAmount - second.netAmount) * direction;
      }
    });
}
