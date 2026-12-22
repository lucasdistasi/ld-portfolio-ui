import { useNavigation, Outlet } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Navbar } from '@/shared/components/Navbar';
import { Footer } from '@/shared/components/Footer';
import { ScrollToTop } from '../../shared/components/ScrollToTop';

export function RootLayout() {
  const navigation = useNavigation();

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      {navigation.state === 'loading' && (
        <div
          aria-label="Loading page"
          className="bg-background/95 text-muted-foreground fixed top-3 right-4 z-50 rounded-full border p-2 shadow-sm"
          role="status"
        >
          <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
        </div>
      )}
      <ScrollToTop />
      <Navbar />
      <main className="mx-auto w-full max-w-[95%] flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
