import type { ProblemDetailResponse } from '@/shared/types/problemDetailResponse.ts';

export class ApiError extends Error {
  problem?: ProblemDetailResponse;

  constructor(message: string, problem?: ProblemDetailResponse) {
    super(message);
    this.name = 'ApiError';
    this.problem = problem;
  }
}
