import { Outlet } from 'react-router-dom';
import { Navbar } from '@/shared/components/Navbar';
import { Footer } from '@/shared/components/Footer';
import { ScrollToTop } from '../../shared/components/ScrollToTop';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';

export function RootLayout() {
  useDocumentTitle('Portfolio');
  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      <ScrollToTop />
      <Navbar />
      <main className="mx-auto w-full max-w-[95%] flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
