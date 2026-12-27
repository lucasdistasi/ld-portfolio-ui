import { useState } from 'react';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Card, CardContent } from '@/shared/shadcn/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Loader2 } from 'lucide-react';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { AddVaultDialog } from '../components/AddVaultDialog';
import { useGetVaults } from '../hooks/useGetVaults';
import { usePostVault } from '../hooks/usePostVault';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';

export const VaultsPage = () => {
  useDocumentTitle('Gold | Vaults');
  const [dialogOpen, setDialogOpen] = useState(false);
  const { data, isLoading, error } = useGetVaults();
  const { mutateAsync } = usePostVault();
  const vaults = data ?? [];

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Vaults</h1>
        <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setDialogOpen(true)}>
          Add Vault
        </Button>
      </div>

      <AddVaultDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onAdd={async (name) => {
          await mutateAsync({ name });
        }}
      />

      {isLoading && (
        <div role="status" aria-label="Loading vaults" className="flex justify-center py-12">
          <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
        </div>
      )}
      {!isLoading && error && <ErrorCard {...getErrorProps(error)} />}
      {!isLoading && !error && vaults.length === 0 && (
        <p className="text-muted-foreground py-12 text-center">No vaults found</p>
      )}
      {!isLoading && !error && vaults.length > 0 && (
        <Card className="bg-card border-border text-card-foreground">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground pl-6">Name</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vaults.map((vault) => (
                  <TableRow key={vault.id} className="border-border hover:bg-accent/50">
                    <TableCell className="pl-6 font-medium">{vault.name}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </>
  );
};

export { VaultsPage as Component };
