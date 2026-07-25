import { useState } from 'react';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Card, CardContent } from '@/shared/shadcn/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/shadcn/components/ui/table';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { AddBrokerDialog } from '../components/AddBrokerDialog';
import { useGetBrokers } from '../hooks/useGetBrokers';
import { usePostBroker } from '../hooks/usePostBroker';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';

export const BrokersPage = () => {
  useDocumentTitle('CEDEARs | Brokers');

  const [dialogOpen, setDialogOpen] = useState(false);
  const { data, isLoading, error } = useGetBrokers();
  const { mutateAsync } = usePostBroker();
  const brokers = data ?? [];

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Brokers</h1>
        <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => setDialogOpen(true)}>
          Add Broker
        </Button>
      </div>

      <AddBrokerDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onAdd={async (name) => {
          await mutateAsync({ name });
        }}
      />

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-48 w-full rounded-lg" />
        </div>
      ) : error ? (
        <ErrorCard {...getErrorProps(error)} />
      ) : brokers.length === 0 ? (
        <p className="text-muted-foreground py-12 text-center">No brokers found</p>
      ) : (
        <Card className="bg-card border-border text-card-foreground">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground pl-6">Name</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {brokers.map((broker) => (
                  <TableRow key={broker.id} className="border-border hover:bg-accent/50">
                    <TableCell className="pl-6 font-medium">{broker.name}</TableCell>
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
