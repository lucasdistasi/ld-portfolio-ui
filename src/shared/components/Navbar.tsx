import { useState } from 'react';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Link } from 'react-router-dom';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/shadcn/components/ui/dropdown-menu';
import { ChevronDown, Menu, X } from 'lucide-react';
import { DarkModeToggle } from '@/shared/components/DarkModeToggle';
import { PrivacyModeToggle } from '@/shared/components/PrivacyModeToggle';

interface NavChild {
  label: string;
  to?: string;
}

interface NavItem {
  label: string;
  to?: string; // if set → plain link, no dropdown
  children?: NavChild[];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/' },
  {
    label: 'Crypto',
    children: [
      { label: 'Insights', to: '/cryptos/insights' },
      { label: 'Cryptos', to: '/cryptos' },
      { label: 'Platforms', to: '/cryptos/platforms' },
      { label: 'Goals', to: '/cryptos/goals' },
      { label: 'Price Targets', to: '/cryptos/price-targets' },
      { label: 'Transactions', to: '/cryptos/transactions' },
    ],
  },
  {
    label: 'Cedears',
    children: [
      { label: 'Insights', to: '/cedears/insights' },
      { label: 'Cedears', to: '/cedears' },
      { label: 'Brokers', to: '/cedears/brokers' },
      { label: 'Transactions', to: '/cedears/transactions' },
    ],
  },
  {
    label: 'Gold',
    children: [
      { label: 'Insights', to: '/gold/insights' },
      { label: 'Items', to: '/gold' },
      { label: 'Vaults', to: '/gold/vaults' },
      { label: 'Transactions', to: '/gold/transactions' },
    ],
  },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  return (
    <header className="border-border bg-card text-card-foreground sticky top-0 z-50 border-b">
      {/* Top bar */}
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <span className="text-foreground text-lg font-semibold">Portfolio</span>

        {/* Desktop nav */}
        <div className="hidden items-center gap-4 sm:flex">
          {NAV_ITEMS.map((item) =>
            !item.children ? (
              <Button
                key={item.label}
                variant="ghost"
                className="text-foreground hover:bg-accent hover:text-accent-foreground"
                asChild
              >
                <Link to={item.to!}>{item.label}</Link>
              </Button>
            ) : (
              <DropdownMenu key={item.label}>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="text-foreground hover:bg-accent hover:text-accent-foreground flex items-center gap-1"
                  >
                    {item.label} <ChevronDown className="h-4 w-4 opacity-60" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {item.children.map((child) =>
                    child.to ? (
                      <DropdownMenuItem key={child.label} asChild className="cursor-pointer">
                        <Link to={child.to}>{child.label}</Link>
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem key={child.label}>{child.label}</DropdownMenuItem>
                    ),
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            ),
          )}
          <PrivacyModeToggle />
          <DarkModeToggle />
        </div>

        {/* Mobile: privacy toggle, theme toggle, and hamburger */}
        <div className="flex items-center gap-2 sm:hidden">
          <PrivacyModeToggle />
          <DarkModeToggle />
          <button
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Toggle menu"
            className="hover:bg-accent hover:text-accent-foreground flex items-center justify-center rounded-md p-2 transition-colors"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav className="border-border flex flex-col items-center gap-1 border-t px-4 py-3 sm:hidden">
          {NAV_ITEMS.map((item) =>
            !item.children ? (
              <Link
                key={item.label}
                to={item.to!}
                onClick={close}
                className="hover:bg-accent hover:text-accent-foreground block w-full rounded-md px-3 py-2 text-center text-sm font-medium transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <div key={item.label} className="w-full">
                <p className="text-muted-foreground px-3 pt-2 pb-1 text-center text-xs font-semibold tracking-wide uppercase">
                  {item.label}
                </p>
                {item.children.map((child) =>
                  child.to ? (
                    <Link
                      key={child.label}
                      to={child.to}
                      onClick={close}
                      className="hover:bg-accent hover:text-accent-foreground block w-full rounded-md px-3 py-2 text-center text-sm transition-colors"
                    >
                      {child.label}
                    </Link>
                  ) : (
                    <button
                      key={child.label}
                      onClick={close}
                      className="hover:bg-accent hover:text-accent-foreground w-full rounded-md px-3 py-2 text-center text-sm transition-colors"
                    >
                      {child.label}
                    </button>
                  ),
                )}
              </div>
            ),
          )}
        </nav>
      )}
    </header>
  );
}
