import { Button } from "@/shadcn/components/ui/button";
import { Link } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shadcn/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { DarkModeToggle } from "@/shared/components/DarkModeToggle";

export function Navbar() {
  return (
    <header className="border-b border-border bg-card text-card-foreground">
      <div className="flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <span className="font-semibold text-lg text-foreground">
            Portfolio
          </span>
        </div>

        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            className="text-foreground hover:bg-accent hover:text-accent-foreground"
            asChild
          >
            <Link to="/">Home</Link>
          </Button>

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
              <DropdownMenuItem>Cryptos</DropdownMenuItem>
              <DropdownMenuItem>Platforms</DropdownMenuItem>
              <DropdownMenuItem>Goals</DropdownMenuItem>
              <DropdownMenuItem>Targets</DropdownMenuItem>
              <DropdownMenuItem>Transactions</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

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
      </div>
    </header>
  );
}
