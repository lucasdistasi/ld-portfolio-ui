function requireEnv(name: string): string {
  const value = import.meta.env[name] as string | undefined;

  if (!value) {
    throw new Error(`Missing required env var: ${name}. Set it in .env or pass as --build-arg in Docker.`);
  }

  return value;
}

export const env = {
  api: {
    portfolioBalanceTrackerApiBaseUrl: requireEnv('VITE_API_PORTFOLIO_BALANCE_TRACKER_BASE_URL'),
    cryptoBalanceTrackerApiBaseUrl: requireEnv('VITE_API_CRYPTO_BALANCE_TRACKER_BASE_URL'),
    transactionServiceApiBaseUrl: requireEnv('VITE_API_TRANSACTION_SERVICE_BASE_URL'),
    aurumBalanceTrackerApiBaseUrl: requireEnv('VITE_API_AURUM_BALANCE_TRACKER_BASE_URL'),
    goldServiceApiBaseUrl: requireEnv('VITE_API_GOLD_SERVICE_BASE_URL'),
    cedearsBalanceTrackerApiBaseUrl: requireEnv('VITE_API_CEDEARS_BALANCE_TRACKER_BASE_URL'),
  },
} as const;
