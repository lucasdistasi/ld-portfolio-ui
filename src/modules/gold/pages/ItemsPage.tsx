import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Button } from '@/shared/shadcn/components/ui/button';

interface SupplierResponse {
  id: string;
  name: string;
}

interface AurumResponse {
  id: string;
  price: string;
  grams: string;
  karat: string;
  type: string;
  description: string;
  supplier: SupplierResponse;
}

const ALL_ITEMS: AurumResponse[] = [
  {
    id: '1',
    price: '85000',
    grams: '10',
    karat: '24',
    type: 'BAR',
    description: 'Oro puro lingote 10g',
    supplier: { id: '1', name: 'Galicia' },
  },
  {
    id: '2',
    price: '42500',
    grams: '5',
    karat: '24',
    type: 'BAR',
    description: 'Oro puro lingote 5g',
    supplier: { id: '1', name: 'Galicia' },
  },
  {
    id: '3',
    price: '17000',
    grams: '2',
    karat: '24',
    type: 'BAR',
    description: 'Oro puro lingote 2g',
    supplier: { id: '2', name: 'Banco Nacion' },
  },
  {
    id: '4',
    price: '68000',
    grams: '10',
    karat: '18',
    type: 'COIN',
    description: 'Moneda oro 18k 10g',
    supplier: { id: '3', name: 'Supervielle' },
  },
  {
    id: '5',
    price: '34000',
    grams: '5',
    karat: '18',
    type: 'COIN',
    description: 'Moneda oro 18k 5g',
    supplier: { id: '2', name: 'Banco Nacion' },
  },
  {
    id: '6',
    price: '25500',
    grams: '3',
    karat: '24',
    type: 'BAR',
    description: 'Oro puro lingote 3g',
    supplier: { id: '4', name: 'Macro' },
  },
  {
    id: '7',
    price: '13600',
    grams: '2',
    karat: '18',
    type: 'COIN',
    description: 'Moneda oro 18k 2g',
    supplier: { id: '3', name: 'Supervielle' },
  },
  {
    id: '8',
    price: '170000',
    grams: '20',
    karat: '24',
    type: 'BAR',
    description: 'Oro puro lingote 20g',
    supplier: { id: '1', name: 'Galicia' },
  },
];

export const ItemsPage = () => {
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Items</h1>
        <Button className="bg-blue-600 text-white hover:bg-blue-700">+ Add Item</Button>
      </div>

      <div className="border-border bg-card overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground pl-6">Description</TableHead>
              <TableHead className="text-muted-foreground">Type</TableHead>
              <TableHead className="text-muted-foreground">Karat</TableHead>
              <TableHead className="text-muted-foreground text-right">Grams</TableHead>
              <TableHead className="text-muted-foreground text-right">Price</TableHead>
              <TableHead className="text-muted-foreground pr-6">Supplier</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ALL_ITEMS.map((item) => (
              <TableRow key={item.id} className="border-border hover:bg-accent/50">
                <TableCell className="pl-6 font-medium">{item.description}</TableCell>
                <TableCell className="text-muted-foreground">{item.type}</TableCell>
                <TableCell className="text-muted-foreground">{item.karat}k</TableCell>
                <TableCell className="text-right">{item.grams}g</TableCell>
                <TableCell className="text-right font-semibold">
                  ${parseInt(item.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell className="text-muted-foreground pr-6">{item.supplier.name}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
};
