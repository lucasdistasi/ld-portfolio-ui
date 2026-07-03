export const env = {
  api: {
    portfolioBalanceTrackerApiBaseUrl: import.meta.env.VITE_API_PORTFOLIO_BALANCE_TRACKER_BASE_URL as string,
    transactionServiceApiBaseUrl: import.meta.env.VITE_API_TRANSACTION_SERVICE_BASE_URL as string,
    aurumBalanceTrackerApiBaseUrl: import.meta.env.VITE_API_AURUM_BALANCE_TRACKER_BASE_URL as string,
    goldServiceApiBaseUrl: import.meta.env.VITE_API_GOLD_SERVICE_BASE_URL as string,
  },
} as const;
