import { Button } from '@/shared/shadcn/components/ui/button';
import { Card, CardContent } from '@/shared/shadcn/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { BarChart2, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Supplier {
  id: number;
  name: string;
}

const MOCK_SUPPLIERS: Supplier[] = [
  { id: 1, name: 'Galicia' },
  { id: 2, name: 'Banco Nacion' },
  { id: 3, name: 'Supervielle' },
  { id: 4, name: 'Macro' },
];

export const SuppliersPage = () => {
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Suppliers</h1>
        <Button className="bg-blue-600 text-white hover:bg-blue-700">+ Add Supplier</Button>
      </div>

      <Card className="bg-card border-border text-card-foreground">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground pl-6">Name</TableHead>
                <TableHead className="text-muted-foreground pr-6 text-right" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {MOCK_SUPPLIERS.map((supplier) => (
                <TableRow key={supplier.id} className="border-border hover:bg-accent/50">
                  <TableCell className="pl-6 font-medium">{supplier.name}</TableCell>
                  <TableCell className="pr-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-muted-foreground hover:text-foreground hover:bg-accent gap-1"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Link to={`/gold/suppliers/${supplier.id}`}>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="hover:bg-accent cursor-pointer gap-1 text-blue-400 hover:text-blue-300"
                        >
                          <BarChart2 className="h-3.5 w-3.5" />
                          View Insights
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="hover:bg-accent gap-1 text-red-400 hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
};
