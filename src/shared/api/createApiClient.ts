import axios, { AxiosError, type AxiosInstance } from 'axios';
import { ApiError } from '@/shared/errors/ApiError';
import type { ProblemDetailResponse } from '@/shared/types/problemDetailResponse';

export function createApiClient(baseURL: string): AxiosInstance {
  const instance = axios.create({ baseURL, timeout: 30_000 });

  instance.interceptors.response.use(
    (response) => response,
    (error: AxiosError<ProblemDetailResponse>) => {
      if (error.response?.data?.title && error.response?.data?.status) {
        return Promise.reject(new ApiError(error.response.data.title, error.response.data));
      }

      return Promise.reject(error);
    },
  );

  return instance;
}
