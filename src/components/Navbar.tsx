import {Button} from "@/shadcn/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shadcn/components/ui/dropdown-menu"
import {ChevronDown} from "lucide-react"

export function Navbar() {
  return (
    <header className="border-b border-zinc-800 bg-zinc-900 text-zinc-100">
      <div className="flex h-16 items-center justify-between px-6">

        {/* Left */}
        <div className="flex items-center gap-4">
          <span className="font-semibold text-lg text-zinc-100">Portfolio</span>
        </div>

        {/* Right */}
        <div className="flex items-center gap-4">

          {/* Home */}
          <Button variant="ghost" className="text-zinc-100 hover:bg-zinc-800 hover:text-white">Home</Button>

          {/* Crypto */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="flex items-center gap-1 text-zinc-100 hover:bg-zinc-800 hover:text-white"
              >
                Crypto <ChevronDown className="h-4 w-4 opacity-60"/>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="bg-zinc-900 border-zinc-800 text-zinc-100">
              <DropdownMenuItem className="hover:bg-zinc-800 focus:bg-zinc-800 focus:text-white">
                Platforms
              </DropdownMenuItem>
              <DropdownMenuItem className="hover:bg-zinc-800 focus:bg-zinc-800 focus:text-white">
                Goals
              </DropdownMenuItem>
              <DropdownMenuItem className="hover:bg-zinc-800 focus:bg-zinc-800 focus:text-white">
                Targets
              </DropdownMenuItem>
              <DropdownMenuItem className="hover:bg-zinc-800 focus:bg-zinc-800 focus:text-white">
                Transactions
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Stock */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="flex items-center gap-1 text-zinc-100 hover:bg-zinc-800 hover:text-white"
              >
                Stock <ChevronDown className="h-4 w-4 opacity-60"/>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="bg-zinc-900 border-zinc-800 text-zinc-100">
              <DropdownMenuItem className="hover:bg-zinc-800 focus:bg-zinc-800 focus:text-white">
                Brokers
              </DropdownMenuItem>
              <DropdownMenuItem className="hover:bg-zinc-800 focus:bg-zinc-800 focus:text-white">
                Transactions
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Gold */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="flex items-center gap-1 text-zinc-100 hover:bg-zinc-800 hover:text-white"
              >
                Gold <ChevronDown className="h-4 w-4 opacity-60"/>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="bg-zinc-900 border-zinc-800 text-zinc-100">
              <DropdownMenuItem className="hover:bg-zinc-800 focus:bg-zinc-800 focus:text-white">
                Suppliers
              </DropdownMenuItem>
              <DropdownMenuItem className="hover:bg-zinc-800 focus:bg-zinc-800 focus:text-white">
                Transactions
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}