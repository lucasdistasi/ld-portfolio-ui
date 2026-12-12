export function Footer() {
  return (
    <footer className="border-border bg-card text-muted-foreground border-t">
      <div className="px-6 py-4 text-center text-sm">
        <p>Made by Lucas Di Stasi</p>
        <p className="mt-2">
          Powered by{' '}
          <a
            href="https://www.coingecko.com/en/api/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
          >
            CoinGecko API
          </a>
          {' and '}
          <a
            href="https://coinmarketcap.com/api/pricing/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
          >
            CoinMarketCap API
          </a>
        </p>
      </div>
    </footer>
  );
}
