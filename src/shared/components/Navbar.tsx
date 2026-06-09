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
      { label: 'Goals' },
      { label: 'Targets' },
      { label: 'Transactions', to: '/cryptos/transactions' },
    ],
  },
  {
    label: 'Cedears',
    children: [
      { label: 'Insights', to: '/cedears/insights' },
      { label: 'Cedears', to: '/cedears' },
      { label: 'Brokers' },
      { label: 'Transactions' },
    ],
  },
  {
    label: 'Gold',
    children: [
      { label: 'Insights', to: '/gold/insights' },
      { label: 'Items' },
      { label: 'Suppliers' },
      { label: 'Transactions' },
    ],
  },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  return (
    <header className="border-b border-border bg-card text-card-foreground">
      {/* Top bar */}
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <span className="font-semibold text-lg text-foreground">Portfolio</span>

        {/* Desktop nav */}
        <div className="hidden sm:flex items-center gap-4">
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
                    className="flex items-center gap-1 text-foreground hover:bg-accent hover:text-accent-foreground"
                  >
                    {item.label} <ChevronDown className="h-4 w-4 opacity-60" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {item.children.map((child) =>
                    child.to ? (
                      <DropdownMenuItem
                        key={child.label}
                        asChild
                        className="cursor-pointer"
                      >
                        <Link to={child.to}>{child.label}</Link>
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem key={child.label}>
                        {child.label}
                      </DropdownMenuItem>
                    ),
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            ),
          )}
          <DarkModeToggle />
        </div>

        {/* Mobile: dark toggle + hamburger */}
        <div className="flex items-center gap-2 sm:hidden">
          <DarkModeToggle />
          <button
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Toggle menu"
            className="flex items-center justify-center rounded-md p-2 hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            {menuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav className="sm:hidden border-t border-border px-4 py-3 flex flex-col gap-1 items-center">
          {NAV_ITEMS.map((item) =>
            !item.children ? (
              <Link
                key={item.label}
                to={item.to!}
                onClick={close}
                className="block w-full text-center rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <div key={item.label} className="w-full">
                <p className="px-3 pt-2 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground text-center">
                  {item.label}
                </p>
                {item.children.map((child) =>
                  child.to ? (
                    <Link
                      key={child.label}
                      to={child.to}
                      onClick={close}
                      className="block w-full text-center rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground transition-colors"
                    >
                      {child.label}
                    </Link>
                  ) : (
                    <button
                      key={child.label}
                      onClick={close}
                      className="w-full text-center rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground transition-colors"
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
