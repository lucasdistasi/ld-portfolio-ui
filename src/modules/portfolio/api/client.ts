import axios, { type AxiosInstance } from 'axios';
import { env } from '@/shared/config/env';

export const portfolioBalanceTrackerApi: AxiosInstance = axios.create({
  baseURL: env.api.portfolioApiBaseUrl,
});
