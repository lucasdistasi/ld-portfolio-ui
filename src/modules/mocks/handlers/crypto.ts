import { http, HttpResponse } from 'msw/http';
import { env } from '@/shared/config/env.ts';
import { cryptoPlatforms } from '../data/crypto.ts';

const api = env.api.cryptoBalanceTrackerApiBaseUrl;

export const cryptoHandlers = [http.get(`${api}/v1/platforms`, () => HttpResponse.json(cryptoPlatforms))];
