import { useState, useRef, useEffect } from 'react';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Card, CardContent } from '@/shared/shadcn/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Loader2 } from 'lucide-react';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { useGetGoldItems } from '../hooks/useGetGoldItems';
import { usePostGoldItem } from '../hooks/usePostGoldItem';
import { AddGoldTransactionDialog } from '../components/AddGoldTransactionDialog';
import type { AurumResponse } from '../types/responses/aurumResponse';

export const ItemsPage = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [page, setPage] = useState(0);
  const { mutateAsync } = usePostGoldItem();
  const [items, setItems] = useState<AurumResponse[]>([]);
  const accumulatedPagesRef = useRef<Set<number>>(new Set());
  const resetRef = useRef(false);
  const { data, isLoading, error } = useGetGoldItems({ page });

  useEffect(() => {
    if (!data?.content) return;
    if (page === 0 && (resetRef.current || accumulatedPagesRef.current.size === 0)) {
      resetRef.current = false;
      setItems(data.content);
      accumulatedPagesRef.current = new Set([0]);
    } else if (!accumulatedPagesRef.current.has(page)) {
      setItems((prev) => [...prev, ...data.content]);
      accumulatedPagesRef.current.add(page);
    }
  }, [data, page]);

  const handleLoadMore = () => {
    setPage((p) => p + 1);
  };

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Items</h1>
        <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setDialogOpen(true)}>
          Add Gold Transaction
        </Button>
      </div>

      <AddGoldTransactionDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onAdd={async (data) => {
          await mutateAsync(data);
          resetRef.current = true;
          setPage(0);
        }}
      />

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
        </div>
      ) : error ? (
        <ErrorCard {...getErrorProps(error)} />
      ) : items.length === 0 ? (
        <p className="text-muted-foreground py-12 text-center">No items found</p>
      ) : (
        <Card className="bg-card border-border text-card-foreground">
          <CardContent className="p-0">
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
                {items.map((item) => (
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
          </CardContent>

          {data?.hasNextPage && (
            <div className="border-border flex justify-center border-t py-4">
              <Button
                variant="ghost"
                className="text-muted-foreground hover:text-foreground hover:bg-accent"
                onClick={handleLoadMore}
              >
                Load more
              </Button>
            </div>
          )}
        </Card>
      )}
    </>
  );
};
