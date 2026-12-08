import { Fragment, useState } from 'react';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import type { CedearsCurrency } from '@/modules/cedears/types/responses/topCedearResponse';
import type { BrokerDetailsResponse } from '@/modules/cedears/types/responses/brokerDetailsResponse';
import { sortByBalance } from '@/modules/cedears/utils/sortByBalance';
import { SensitiveValue } from '@/shared/components/SensitiveValue';

type BrokerCedear = BrokerDetailsResponse['cedears'][number];
type TableCurrency = CedearsCurrency | 'ALL';

const TABLE_CURRENCIES: TableCurrency[] = ['ARS', 'USD', 'ALL'];

const formatAmount = (value: string) =>
  Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const CURRENCY_COLUMNS = [
  { key: 'ars' as const, label: 'ARS', prefix: 'AR$', accentColor: 'blue' as const },
  { key: 'usd' as const, label: 'USD', prefix: 'U$D', accentColor: 'emerald' as const },
];

const ACCENT_CLASSES = {
  blue: {
    headerBg: 'bg-blue-500/10',
    headerText: 'text-blue-400',
    cellBg: 'bg-blue-500/5',
    cellText: 'text-blue-400',
  },
  emerald: {
    headerBg: 'bg-emerald-500/10',
    headerText: 'text-emerald-400',
    cellBg: 'bg-emerald-500/5',
    cellText: 'text-emerald-400',
  },
};

const BUTTON_ACTIVE_CLASSES: Record<TableCurrency, string> = {
  ARS: 'bg-blue-600 hover:bg-blue-700 text-white',
  USD: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  ALL: 'bg-slate-600 hover:bg-slate-700 text-white',
};

type Props = {
  cedears: BrokerCedear[];
  colorByTicker: Map<string, string>;
};

export const BrokerHoldingsTable = ({ cedears, colorByTicker }: Props) => {
  const [tableCurrency, setTableCurrency] = useState<TableCurrency>('ALL');

  const showCurrencyColors = tableCurrency === 'ALL';
  const sortCurrency = tableCurrency === 'USD' ? 'usd' : 'ars';
  const sortedCedears = sortByBalance(cedears, (cedear) => cedear.balance[sortCurrency]);

  const visibleColumns = CURRENCY_COLUMNS.filter(
    ({ key }) => tableCurrency === 'ALL' || tableCurrency === key.toUpperCase(),
  );

  const tickerWidth = showCurrencyColors ? 'w-[22%]' : 'w-[26%]';
  const quantityWidth = showCurrencyColors ? 'w-[14%]' : 'w-[19%]';
  const percentageWidth = showCurrencyColors ? 'w-[12%]' : 'w-[20%]';
  const balanceWidth = showCurrencyColors ? 'w-[20%]' : 'w-[35%]';

  const isLastColumn = (index: number) => index === visibleColumns.length - 1;

  return (
    <div className="border-border bg-card overflow-x-auto rounded-lg border">
      <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-3">
        <span className="text-muted-foreground text-sm font-medium">Holdings</span>
        <div className="flex gap-1" role="group" aria-label="Table currency">
          {TABLE_CURRENCIES.map((value) => (
            <Button
              key={value}
              size="sm"
              variant={tableCurrency === value ? 'default' : 'ghost'}
              className={
                tableCurrency === value
                  ? BUTTON_ACTIVE_CLASSES[value]
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }
              aria-pressed={tableCurrency === value}
              onClick={() => setTableCurrency(value)}
            >
              {value}
            </Button>
          ))}
        </div>
      </div>

      <Table className={`table-fixed ${showCurrencyColors ? 'min-w-[960px]' : 'min-w-[700px]'}`}>
        <TableHeader>
          <TableRow className="border-border hover:bg-transparent">
            <TableHead className={`text-muted-foreground pl-6 ${tickerWidth}`}>Ticker</TableHead>
            <TableHead className={`text-muted-foreground text-center ${quantityWidth}`}>Quantity</TableHead>
            {visibleColumns.map(({ key, label, accentColor }, index) => {
              const accent = ACCENT_CLASSES[accentColor];
              const paddingRight = isLastColumn(index) ? 'pr-6' : '';
              return (
                <Fragment key={key}>
                  <TableHead
                    className={`${showCurrencyColors ? `${accent.headerBg} ${accent.headerText}` : 'text-muted-foreground'} text-center ${percentageWidth}`}
                  >
                    % ({label})
                  </TableHead>
                  <TableHead
                    className={`${showCurrencyColors ? accent.headerBg : ''} text-center ${balanceWidth} ${paddingRight}`}
                  >
                    <span
                      className={showCurrencyColors ? `font-semibold ${accent.headerText}` : 'text-muted-foreground'}
                    >
                      {label}
                    </span>{' '}
                    <span className="text-muted-foreground">Balance</span>
                  </TableHead>
                </Fragment>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedCedears.map((cedear) => (
            <TableRow key={cedear.ticker} className="border-border hover:bg-accent/50">
              <TableCell className="pl-6">
                <div className="flex items-center gap-2">
                  {showCurrencyColors && (
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: colorByTicker.get(cedear.ticker) }}
                    />
                  )}
                  <span className="leading-tight font-medium">{cedear.ticker}</span>
                </div>
              </TableCell>
              <TableCell className="text-center font-mono text-sm">
                <SensitiveValue>{cedear.quantity.toLocaleString('en-US', { maximumFractionDigits: 4 })}</SensitiveValue>
              </TableCell>
              {visibleColumns.map(({ key, prefix, accentColor }, index) => {
                const accent = ACCENT_CLASSES[accentColor];
                const paddingRight = isLastColumn(index) ? 'pr-6' : '';
                return (
                  <Fragment key={key}>
                    <TableCell
                      className={`${showCurrencyColors ? `${accent.cellBg} ${accent.cellText}` : 'text-muted-foreground'} text-center`}
                    >
                      {cedear.percentageAllocation[key].toFixed(1)}%
                    </TableCell>
                    <TableCell
                      className={`${showCurrencyColors ? accent.cellBg : ''} text-center font-semibold ${paddingRight}`}
                    >
                      <SensitiveValue>
                        {prefix}
                        {formatAmount(cedear.balance[key])}
                      </SensitiveValue>
                    </TableCell>
                  </Fragment>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
