import { http, HttpResponse } from 'msw/http';
import { env } from '@/shared/config/env.ts';
import { cedearHandlers } from './cedears.ts';
import { cryptoHandlers } from './crypto.ts';
import { goldHandlers } from './gold.ts';
import { portfolioHandlers } from './portfolio.ts';
import { transactionHandlers } from './transactions.ts';

const handlers = [...portfolioHandlers, ...cedearHandlers, ...cryptoHandlers, ...goldHandlers, ...transactionHandlers];
const apiOrigins = new Set(Object.values(env.api).map((baseUrl) => new URL(baseUrl).origin));

export const mockApiHandlers = [
  ...handlers,
  http.all('*', ({ request }) => {
    const url = new URL(request.url);
    if (!apiOrigins.has(url.origin)) return undefined;

    const detail = `No mock response is registered for ${request.method} ${url.pathname}`;
    return HttpResponse.json(
      {
        title: 'Unmocked API request',
        status: 501,
        detail,
      },
      {
        status: 501,
      },
    );
  }),
];
