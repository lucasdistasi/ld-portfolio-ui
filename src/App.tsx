import { router } from './app/routes/router.tsx';
import { QueryProvider } from './app/providers/query-provider.tsx';
import { RouterProvider } from 'react-router-dom';

export default function App() {
  return (
    <QueryProvider>
      <RouterProvider router={router} />
    </QueryProvider>
  );
}
