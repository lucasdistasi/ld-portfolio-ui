import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from '@/app/layouts/RootLayout';
import { MinimalLayout } from '@/app/layouts/MinimalLayout';
import PortfolioHomePage from '@/modules/portfolio/pages/PortfolioHomePage.tsx';
import NotFoundPage from '@/shared/ui/pages/NotFoundPage.tsx';
import ErrorPage from '@/shared/ui/pages/ErrorPage.tsx';
import CryptosPage from '@/modules/crypto/pages/CryptosPage.tsx';
import { PlatformsPage } from '@/modules/crypto/pages/PlatformsPage.tsx';
import { InsightsPage as CryptoInsightsPage } from '@/modules/crypto/pages/InsightsPage.tsx';
import { TransactionsPage as CryptoTransactionsPage } from '@/modules/crypto/pages/TransactionsPage.tsx';
import { InsightsPage as StocksInsightsPage } from '@/modules/stocks/pages/InsightsPage.tsx';
import { InsightsPage as GoldInsightsPage } from '@/modules/gold/pages/InsightsPage.tsx';
import { CryptoDetailsPage } from '@/modules/crypto/pages/CryptoDetailsPage.tsx';
import { PlatformDetailsPage } from '@/modules/crypto/pages/PlatformDetailsPage.tsx';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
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
        path: '/cryptos/:id',
        element: <CryptoDetailsPage />,
      },
      {
        path: '/cryptos/platforms',
        element: <PlatformsPage />,
      },
      {
        path: '/cryptos/platforms/:id',
        element: <PlatformDetailsPage />,
      },
      {
        path: '/cryptos/insights',
        element: <CryptoInsightsPage />,
      },
      {
        path: '/cryptos/transactions',
        element: <CryptoTransactionsPage />,
      },
      {
        path: '/stocks/insights',
        element: <StocksInsightsPage />,
      },
      {
        path: '/gold/insights',
        element: <GoldInsightsPage />,
      },
    ],
  },
  {
    element: <MinimalLayout />,
    children: [
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);
