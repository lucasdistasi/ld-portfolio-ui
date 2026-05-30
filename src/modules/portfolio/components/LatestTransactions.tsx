import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/shadcn/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/shadcn/components/ui/table';

type TransactionType = 'Buy' | 'Sell';

interface Transaction {
  id: number;
  date: string;
  asset: string;
  category: 'Crypto' | 'Stock' | 'Gold';
  type: TransactionType;
  quantity: number;
  price: number;
  total: number;
}

const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: 1,
    date: '2026-05-07',
    asset: 'Bitcoin',
    category: 'Crypto',
    type: 'Buy',
    quantity: 0.25,
    price: 62400.0,
    total: 15600.0,
  },
  {
    id: 2,
    date: '2026-05-06',
    asset: 'AAPL',
    category: 'Stock',
    type: 'Sell',
    quantity: 10,
    price: 189.5,
    total: 1895.0,
  },
  {
    id: 3,
    date: '2026-05-05',
    asset: 'Ethereum',
    category: 'Crypto',
    type: 'Buy',
    quantity: 1.5,
    price: 3120.0,
    total: 4680.0,
  },
  {
    id: 4,
    date: '2026-05-04',
    asset: 'Gold 1oz',
    category: 'Gold',
    type: 'Buy',
    quantity: 2,
    price: 2340.5,
    total: 4681.0,
  },
  {
    id: 5,
    date: '2026-05-03',
    asset: 'NVDA',
    category: 'Stock',
    type: 'Buy',
    quantity: 5,
    price: 875.2,
    total: 4376.0,
  },
  {
    id: 6,
    date: '2026-05-02',
    asset: 'Solana',
    category: 'Crypto',
    type: 'Sell',
    quantity: 12,
    price: 148.3,
    total: 1779.6,
  },
  {
    id: 7,
    date: '2026-05-01',
    asset: 'MSFT',
    category: 'Stock',
    type: 'Buy',
    quantity: 3,
    price: 415.8,
    total: 1247.4,
  },
  {
    id: 8,
    date: '2026-04-30',
    asset: 'Gold 1oz',
    category: 'Gold',
    type: 'Sell',
    quantity: 1,
    price: 2310.0,
    total: 2310.0,
  },
  {
    id: 9,
    date: '2026-04-29',
    asset: 'Cardano',
    category: 'Crypto',
    type: 'Buy',
    quantity: 500,
    price: 0.45,
    total: 225.0,
  },
  {
    id: 10,
    date: '2026-04-28',
    asset: 'TSLA',
    category: 'Stock',
    type: 'Sell',
    quantity: 4,
    price: 172.6,
    total: 690.4,
  },
];

const CATEGORY_COLORS: Record<Transaction['category'], string> = {
  Crypto: 'text-blue-400',
  Stock: 'text-violet-400',
  Gold: 'text-amber-400',
};

const TYPE_STYLES: Record<TransactionType, string> = {
  Buy: 'bg-emerald-900/40 text-emerald-400 border border-emerald-700/50',
  Sell: 'bg-red-900/40 text-red-400 border border-red-700/50',
};

export function LatestTransactions() {
  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-foreground">
          Latest Transactions
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table className="[&_th:first-child]:pl-6 [&_th:last-child]:pr-6 [&_td:first-child]:pl-6 [&_td:last-child]:pr-6">
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground">Date</TableHead>
              <TableHead className="text-muted-foreground">Asset</TableHead>
              <TableHead className="text-muted-foreground">Category</TableHead>
              <TableHead className="text-muted-foreground">Type</TableHead>
              <TableHead className="text-muted-foreground text-right">
                Quantity
              </TableHead>
              <TableHead className="text-muted-foreground text-right">
                Price
              </TableHead>
              <TableHead className="text-muted-foreground text-right">
                Total
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {MOCK_TRANSACTIONS.map((tx) => (
              <TableRow
                key={tx.id}
                className="border-border hover:bg-accent/50"
              >
                <TableCell className="text-muted-foreground text-sm">
                  {tx.date}
                </TableCell>
                <TableCell className="font-medium">{tx.asset}</TableCell>
                <TableCell
                  className={`text-sm font-medium ${CATEGORY_COLORS[tx.category]}`}
                >
                  {tx.category}
                </TableCell>
                <TableCell>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-semibold ${TYPE_STYLES[tx.type]}`}
                  >
                    {tx.type}
                  </span>
                </TableCell>
                <TableCell className="text-right text-foreground/80">
                  {tx.quantity}
                </TableCell>
                <TableCell className="text-right text-foreground/80">
                  $
                  {tx.price.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                  })}
                </TableCell>
                <TableCell className="text-right font-semibold">
                  $
                  {tx.total.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                  })}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
