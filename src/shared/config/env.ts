export const env = {
  api: {
    portfolioApiBaseUrl: import.meta.env.VITE_API_PORTFOLIO_BASE_URL as string,
    transactionServiceApiBaseUrl: import.meta.env
      .VITE_API_TRANSACTION_SERVICE_BASE_URL as string,
  },
} as const;
