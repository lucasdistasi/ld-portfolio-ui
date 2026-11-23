import type { ComponentProps } from 'react';
import { QueryProvider } from './app/providers/query-provider.tsx';
import { RouterProvider } from 'react-router-dom';

type AppProps = Pick<ComponentProps<typeof RouterProvider>, 'router'>;

export default function App({ router }: AppProps) {
  return (
    <QueryProvider>
      <RouterProvider router={router} />
    </QueryProvider>
  );
}
