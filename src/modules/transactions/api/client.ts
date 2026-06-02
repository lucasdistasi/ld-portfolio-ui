import axios, { type AxiosInstance } from 'axios';
import { env } from '@/shared/config/env.ts';

export const transactionServiceApi: AxiosInstance = axios.create({
  baseURL: env.api.transactionServiceApiBaseUrl,
});
