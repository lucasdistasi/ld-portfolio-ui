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
import { InsightsPage as CedearInsightsPage } from '@/modules/cedears/pages/InsightsPage.tsx';
import { InsightsPage as GoldInsightsPage } from '@/modules/gold/pages/InsightsPage.tsx';
import { CryptoDetailsPage } from '@/modules/crypto/pages/CryptoDetailsPage.tsx';
import { PlatformDetailsPage } from '@/modules/crypto/pages/PlatformDetailsPage.tsx';
import CedearsPage from '@/modules/cedears/pages/CedearsPage.tsx';
import { BrokersPage } from '@/modules/cedears/pages/BrokersPage.tsx';
import { BrokerDetailsPage } from '@/modules/cedears/pages/BrokerDetailsPage.tsx';
import { TransactionsPage as CedearsTransactionsPage } from '@/modules/cedears/pages/TransactionsPage.tsx';
import { CedearDetailsPage } from '@/modules/cedears/pages/CedearDetailsPage.tsx';
import { SuppliersPage } from '@/modules/gold/pages/SuppliersPage.tsx';
import { ItemsPage } from '@/modules/gold/pages/ItemsPage.tsx';
import { TransactionsPage as GoldTransactionsPage } from '@/modules/gold/pages/TransactionsPage.tsx';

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
        path: '/cedears',
        element: <CedearsPage />,
      },
      {
        path: '/cedears/:ticker',
        element: <CedearDetailsPage />,
      },
      {
        path: '/cedears/insights',
        element: <CedearInsightsPage />,
      },
      {
        path: '/cedears/transactions',
        element: <CedearsTransactionsPage />,
      },
      {
        path: '/cedears/brokers',
        element: <BrokersPage />,
      },
      {
        path: '/cedears/brokers/:id',
        element: <BrokerDetailsPage />,
      },
      {
        path: '/gold/insights',
        element: <GoldInsightsPage />,
      },
      {
        path: '/gold',
        element: <ItemsPage />,
      },
      {
        path: '/gold/transactions',
        element: <GoldTransactionsPage />,
      },
      {
        path: '/gold/suppliers',
        element: <SuppliersPage />,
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
