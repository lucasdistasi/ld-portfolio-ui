import { useState } from 'react';
import { Button } from '@/shadcn/components/ui/button';
import { Link } from 'react-router-dom';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shadcn/components/ui/dropdown-menu';
import { ChevronDown, Menu, X } from 'lucide-react';
import { DarkModeToggle } from '@/shared/components/DarkModeToggle';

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
          <Button
            variant="ghost"
            className="text-foreground hover:bg-accent hover:text-accent-foreground"
            asChild
          >
            <Link to="/">Home</Link>
          </Button>

          {/* Crypto */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="flex items-center gap-1 text-foreground hover:bg-accent hover:text-accent-foreground"
              >
                Crypto <ChevronDown className="h-4 w-4 opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem asChild className="cursor-pointer">
                <Link to="/cryptos/insights">Insights</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="cursor-pointer">
                <Link to="/cryptos">Cryptos</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="cursor-pointer">
                <Link to="/cryptos/platforms">Platforms</Link>
              </DropdownMenuItem>
              <DropdownMenuItem>Goals</DropdownMenuItem>
              <DropdownMenuItem>Targets</DropdownMenuItem>
              <DropdownMenuItem>Transactions</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Stock */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="flex items-center gap-1 text-foreground hover:bg-accent hover:text-accent-foreground"
              >
                Stock <ChevronDown className="h-4 w-4 opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem>Stocks</DropdownMenuItem>
              <DropdownMenuItem>Brokers</DropdownMenuItem>
              <DropdownMenuItem>Transactions</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Gold */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="flex items-center gap-1 text-foreground hover:bg-accent hover:text-accent-foreground"
              >
                Gold <ChevronDown className="h-4 w-4 opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem>Items</DropdownMenuItem>
              <DropdownMenuItem>Suppliers</DropdownMenuItem>
              <DropdownMenuItem>Transactions</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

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
          <Link
            to="/"
            onClick={close}
            className="block w-full text-center rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            Home
          </Link>

          {/* Crypto group */}
          <p className="px-3 pt-2 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Crypto
          </p>
          {['Cryptos', 'Platforms', 'Goals', 'Targets', 'Transactions'].map(
            (item) => (
              <button
                key={item}
                onClick={close}
                className="w-full text-center rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                {item}
              </button>
            ),
          )}

          {/* Stock group */}
          <p className="px-3 pt-2 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Stock
          </p>
          {['Stocks', 'Brokers', 'Transactions'].map((item) => (
            <button
              key={item}
              onClick={close}
              className="w-full text-center rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              {item}
            </button>
          ))}

          {/* Gold group */}
          <p className="px-3 pt-2 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Gold
          </p>
          {['Items', 'Suppliers', 'Transactions'].map((item) => (
            <button
              key={item}
              onClick={close}
              className="w-full text-center rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              {item}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
