import type { RouteObject } from 'react-router-dom';
import { RootLayout } from '@/app/layouts/RootLayout';
import { MinimalLayout } from '@/app/layouts/MinimalLayout';
import NotFoundPage from '@/shared/ui/pages/NotFoundPage.tsx';
import ErrorPage from '@/shared/ui/pages/ErrorPage.tsx';
import { RouteHydrateFallback } from './RouteHydrateFallback';

export const routes = [
  {
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    HydrateFallback: RouteHydrateFallback,
    children: [
      {
        path: '/',
        lazy: () => import('@/modules/portfolio/pages/PortfolioHomePage.tsx'),
      },
      {
        path: '/cryptos',
        lazy: () => import('@/modules/crypto/pages/CryptosPage.tsx'),
      },
      {
        path: '/cryptos/:id',
        lazy: () => import('@/modules/crypto/pages/CryptoDetailsPage.tsx'),
      },
      {
        path: '/cryptos/platforms',
        lazy: () => import('@/modules/crypto/pages/PlatformsPage.tsx'),
      },
      {
        path: '/cryptos/platforms/:id',
        lazy: () => import('@/modules/crypto/pages/PlatformDetailsPage.tsx'),
      },
      {
        path: '/cryptos/goals',
        lazy: () => import('@/modules/crypto/pages/GoalsPage.tsx'),
      },
      {
        path: '/cryptos/price-targets',
        lazy: () => import('@/modules/crypto/pages/PriceTargetsPage.tsx'),
      },
      {
        path: '/cryptos/insights',
        lazy: () => import('@/modules/crypto/pages/InsightsPage.tsx'),
      },
      {
        path: '/cryptos/transactions',
        lazy: () => import('@/modules/crypto/pages/TransactionsPage.tsx'),
      },
      {
        path: '/cedears',
        lazy: () => import('@/modules/cedears/pages/CedearsPage.tsx'),
      },
      {
        path: '/cedears/:ticker',
        lazy: () => import('@/modules/cedears/pages/CedearDetailsPage.tsx'),
      },
      {
        path: '/cedears/insights',
        lazy: () => import('@/modules/cedears/pages/InsightsPage.tsx'),
      },
      {
        path: '/cedears/transactions',
        lazy: () => import('@/modules/cedears/pages/TransactionsPage.tsx'),
      },
      {
        path: '/cedears/brokers',
        lazy: () => import('@/modules/cedears/pages/BrokersPage.tsx'),
      },
      {
        path: '/cedears/brokers/:id',
        lazy: () => import('@/modules/cedears/pages/BrokerDetailsPage.tsx'),
      },
      {
        path: '/gold/insights',
        lazy: () => import('@/modules/gold/pages/InsightsPage.tsx'),
      },
      {
        path: '/gold',
        lazy: () => import('@/modules/gold/pages/ItemsPage.tsx'),
      },
      {
        path: '/gold/transactions',
        lazy: () => import('@/modules/gold/pages/TransactionsPage.tsx'),
      },
      {
        path: '/gold/vaults',
        lazy: () => import('@/modules/gold/pages/VaultsPage.tsx'),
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
] satisfies RouteObject[];
