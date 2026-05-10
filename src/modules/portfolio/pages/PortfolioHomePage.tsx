import { Navbar } from '@/shared/components/Navbar.tsx';
import { Footer } from '@/shared/components/Footer.tsx';
import { PortfolioCard } from '@/modules/portfolio/components/PortfolioCard';
import { BalanceChart } from '@/modules/portfolio/components/BalanceChart.tsx';
import { FearGreedCard } from '@/modules/portfolio/components/FearGreedCard';
import { AllocationChart } from '@/modules/portfolio/components/AllocationChart';
import { TopAssetsChart } from '@/modules/portfolio/components/TopAssetsChart';
import { LatestTransactions } from '@/modules/portfolio/components/LatestTransactions.tsx';

const PORTFOLIO_CARDS = [
  {
    title: 'Total',
    currentBalance: 42350.75,
    percentageChange24h: 2.34,
    netChange24h: 968.12,
  },
  {
    title: 'Crypto',
    currentBalance: 18200.4,
    percentageChange24h: -1.12,
    netChange24h: -206.5,
  },
  {
    title: 'Stocks',
    currentBalance: 15800.0,
    percentageChange24h: 0.87,
    netChange24h: 136.46,
  },
  {
    title: 'Gold',
    currentBalance: 8350.35,
    percentageChange24h: 3.21,
    netChange24h: 259.2,
  },
];

const PortfolioHomePage = () => {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />
      <main className="w-full max-w-[95%] mx-auto flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {PORTFOLIO_CARDS.map((card) => (
            <PortfolioCard key={card.title} {...card} />
          ))}
        </div>

        <div className="mt-6">
          <BalanceChart />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 2xl:grid-cols-3">
          <AllocationChart />
          <TopAssetsChart />
          <div className="flex flex-col gap-6 md:grid md:grid-cols-2 2xl:flex 2xl:flex-col">
            <FearGreedCard title="Crypto Fear & Greed Index" value={28} />
            <FearGreedCard title="Stocks Fear & Greed Index" value={61} />
          </div>
        </div>

        <div className="mt-6">
          <LatestTransactions />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PortfolioHomePage;
