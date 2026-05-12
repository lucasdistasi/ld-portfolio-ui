import { createBrowserRouter } from 'react-router-dom';
import PortfolioHomePage from '@/modules/portfolio/pages/PortfolioHomePage.tsx';
import NotFoundPage from '@/shared/ui/pages/NotFoundPage.tsx';
import ErrorPage from '@/shared/ui/pages/ErrorPage.tsx';
import CryptosPage from '@/modules/crypto/pages/CryptosPage.tsx';
import { PlatformsPage } from '@/modules/crypto/pages/PlatformsPage.tsx';

export const router = createBrowserRouter([
  {
    errorElement: <ErrorPage />,
    children: [
      {
        path: '/',
        element: <PortfolioHomePage />,
      },
      {
        path: '/cryptos',
        element: <CryptosPage />,
      },
      {
        path: '/cryptos/platforms',
        element: <PlatformsPage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);
