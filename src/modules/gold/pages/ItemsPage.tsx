import { useState } from 'react';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Eye, Loader2 } from 'lucide-react';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { getPageNumbers } from '@/shared/utils/getPageNumbers';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { useGetGoldItems } from '../hooks/useGetGoldItems';
import { usePostGoldItem } from '../hooks/usePostGoldItem';
import { AddTransactionDialog } from '../components/AddTransactionDialog.tsx';
import { ItemTransactionsDialog } from '../components/ItemTransactionsDialog';
import { UnrealizedPnlValue } from '../components/UnrealizedPnlValue';
import type { AurumResponse } from '../types/responses/aurumResponse';
import { SensitiveValue } from '@/shared/components/SensitiveValue';

export const ItemsPage = () => {
  useDocumentTitle('Gold | Items');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<AurumResponse | null>(null);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const { mutateAsync } = usePostGoldItem();
  const { data, isLoading, error } = useGetGoldItems({ page, size: pageSize });

  const items = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;
  const totalElements = data?.totalElements ?? 0;

  const handlePageSizeChange = (newSize: string) => {
    setPageSize(Number(newSize));
    setPage(0);
  };

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Items</h1>
        <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setDialogOpen(true)}>
          Add Gold Transaction
        </Button>
      </div>

      <AddTransactionDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onAdd={async (data) => {
          await mutateAsync({
            ...data,
            grams: Number(data.grams),
            arsPrice: Number(data.arsPrice),
            usdPrice: Number(data.usdPrice),
          });
          setPage(0);
        }}
      />

      <ItemTransactionsDialog item={selectedItem} onClose={() => setSelectedItem(null)} />

      {isLoading && (
        <div role="status" aria-label="Loading gold items" className="flex justify-center py-12">
          <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
        </div>
      )}
      {!isLoading && error && <ErrorCard {...getErrorProps(error)} />}
      {!isLoading && !error && items.length === 0 && (
        <p className="text-muted-foreground py-12 text-center">No items found</p>
      )}
      {!isLoading && !error && items.length > 0 && (
        <div className="border-border bg-card overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground w-[400px] pl-6">Description</TableHead>
                <TableHead className="text-muted-foreground w-20 text-center">Type</TableHead>
                <TableHead className="text-muted-foreground w-20 text-center">Karat</TableHead>
                <TableHead className="text-muted-foreground w-24 text-right">Grams</TableHead>
                <TableHead className="text-muted-foreground w-32 text-right">Price</TableHead>
                <TableHead className="text-muted-foreground w-[140px] text-right">Unrealized PnL</TableHead>
                <TableHead className="text-muted-foreground w-[140px] text-center">Vault</TableHead>
                <TableHead className="text-muted-foreground w-[140px] pr-6 text-center">Supplier</TableHead>
                <TableHead className="text-muted-foreground w-24 pr-6 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id} className="border-border hover:bg-accent/50">
                  <TableCell className="max-w-[400px] truncate pl-6 font-medium">{item.description}</TableCell>
                  <TableCell className="text-muted-foreground text-center">{item.type}</TableCell>
                  <TableCell className="text-muted-foreground text-center">{item.karat}k</TableCell>
                  <TableCell className="text-right">
                    <SensitiveValue>{item.grams}g</SensitiveValue>
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    <SensitiveValue>
                      ${Number(item.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </SensitiveValue>
                  </TableCell>
                  <TableCell className="text-right">
                    <UnrealizedPnlValue value={item.unrealizedPnl} />
                  </TableCell>
                  <TableCell className="text-muted-foreground max-w-[140px] truncate text-center">
                    {item.vault.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground max-w-[140px] truncate pr-6 text-center">
                    {item.supplier}
                  </TableCell>
                  <TableCell className="pr-6 text-right">
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`View ${item.description} details`}
                      className="hover:bg-accent gap-1 text-blue-400 hover:text-blue-300"
                      onClick={() => setSelectedItem(item)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {data && (
            <nav
              aria-label="Table pagination"
              className="border-border flex items-center justify-between border-t px-6 py-3"
            >
              <div className="flex items-center gap-4">
                <p className="text-muted-foreground text-sm">
                  Showing {items.length} of {totalElements} results
                </p>
                <Select value={String(pageSize)} onValueChange={handlePageSizeChange}>
                  <SelectTrigger aria-label="Results per page" className="h-8 w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="15">15</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-muted-foreground h-8 w-8 p-0"
                  aria-label="Jump back 10 pages"
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 10))}
                >
                  <ChevronsLeft className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-muted-foreground h-8 w-8 p-0"
                  aria-label="Previous page"
                  disabled={page === 0}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                {getPageNumbers(page, totalPages).map((entry) => {
                  if (entry.type === 'ellipsis') {
                    return (
                      <span key={`ellipsis-${entry.position}`} className="text-muted-foreground px-1 text-sm">
                        ...
                      </span>
                    );
                  }
                  const pageNum = entry.number;
                  return (
                    <Button
                      key={pageNum}
                      size="sm"
                      variant={pageNum === page ? 'default' : 'ghost'}
                      className={`h-8 min-w-8 p-0 ${
                        pageNum === page
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                      }`}
                      aria-label={`Page ${pageNum + 1}`}
                      aria-current={pageNum === page ? 'page' : undefined}
                      onClick={() => setPage(pageNum)}
                    >
                      {pageNum + 1}
                    </Button>
                  );
                })}

                <Button
                  size="sm"
                  variant="ghost"
                  className="text-muted-foreground h-8 w-8 p-0"
                  aria-label="Next page"
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage((p) => p + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-muted-foreground h-8 w-8 p-0"
                  aria-label="Jump forward 10 pages"
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 10))}
                >
                  <ChevronsRight className="h-4 w-4" />
                </Button>
              </div>
            </nav>
          )}
        </div>
      )}
    </>
  );
};

export { ItemsPage as Component };
