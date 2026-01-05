"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Menu,
  Search,
  Bell,
  Star,
  ChevronDown,
  Settings2,
  ExternalLink,
  TrendingUp,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useCoinStore, type Coin } from "@/lib/store";

export const COINS = [
  {
    symbol: "BTC",
    name: "Bitcoin",
    price: "107,266.52",
    change: "-2.00%",
    marketCap: "$2.1T",
    volume: "$45.2B",
    high: "109,850.00",
    low: "105,200.50",
  },
  {
    symbol: "ETH",
    name: "Ethereum",
    price: "3,842.15",
    change: "+1.25%",
    marketCap: "$468B",
    volume: "18.9B",
    high: "3,950.00",
    low: "3,750.25",
  },
  {
    symbol: "SOL",
    name: "Solana",
    price: "184.42",
    change: "+4.12%",
    marketCap: "$82.5B",
    volume: "$3.2B",
    high: "188.50",
    low: "175.80",
  },
];

interface HeaderProps {
  selectedCoin: Coin;
  liveChange: number;
}

export function Header({ selectedCoin, liveChange }: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const router = useRouter();
  const setSelectedCoin = useCoinStore((state) => state.setSelectedCoin);

  const handleCoinSelect = (coin: Coin) => {
    setSelectedCoin(coin);
    setDropdownOpen(false);
    // Navigate to the new coin's trade page
    router.push(`/trade/${coin.symbol.toLowerCase()}`);
  };

  return (
    <header className="flex flex-col border-b border-border/50 bg-background/95 backdrop-blur sticky top-0 z-50">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border/20">
        <div className="flex items-center gap-2">
          <Menu className="h-5 w-5 text-muted-foreground" />
          <div className="h-6 w-6 bg-primary rounded-full flex items-center justify-center">
            <span className="text-[10px] font-bold text-background">v0</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Search className="h-5 w-5 text-muted-foreground" />
          <Bell className="h-5 w-5 text-muted-foreground" />
          <div className="h-8 w-8 rounded-full bg-muted border border-border/50" />
        </div>
      </div>

      <div className="flex items-center justify-between px-4 py-3">
        <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
          <DropdownMenuTrigger asChild>
            <div className="flex items-center gap-2 cursor-pointer group hover:opacity-80 transition-opacity">
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-bold group-hover:text-primary transition-colors">
                    {selectedCoin.symbol}/USDT
                  </span>
                  <span className="text-sm font-medium text-muted-foreground group-hover:text-accent transition-colors">
                    {selectedCoin.name}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors duration-200",
                      dropdownOpen && "rotate-180"
                    )}
                  />
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-accent">
                    ${selectedCoin.price}
                  </span>
                  <span
                    className={cn(
                      "font-medium",
                      liveChange >= 0 ? "text-primary" : "text-secondary"
                    )}
                  >
                    {liveChange >= 0 ? "▲" : "▼"}{" "}
                    {Math.abs(liveChange).toFixed(2)}%
                  </span>
                  <span className="text-muted-foreground">
                    Vol: {selectedCoin.volume}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-1">
                  <span>
                    High:{" "}
                    <span className="text-foreground">{selectedCoin.high}</span>
                  </span>
                  <span>
                    Low:{" "}
                    <span className="text-foreground">{selectedCoin.low}</span>
                  </span>
                </div>
              </div>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-56 bg-card border-border shadow-xl z-[150] rounded-lg overflow-hidden"
            forceMount={dropdownOpen}
          >
            <div className="max-h-64 overflow-y-auto">
              {COINS.map((coin) => (
                <div
                  key={coin.symbol}
                  className="flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-black/40 transition-colors border-b border-border/20 last:border-0"
                  onClick={() => handleCoinSelect(coin)}
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div className="h-6 w-6 rounded-full bg-primary/30 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-primary">
                        {coin.symbol[0]}
                      </span>
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-bold text-xs text-foreground">
                        {coin.symbol}
                      </span>
                      <span className="text-[10px] text-muted-foreground truncate">
                        {coin.name}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-0.5 flex-shrink-0 ml-2">
                    <span className="text-xs font-bold text-accent">
                      ${coin.price}
                    </span>
                    <span
                      className={cn(
                        "text-[9px] font-bold px-1 py-0.5 rounded",
                        coin.change.startsWith("+")
                          ? "bg-primary/20 text-primary"
                          : "bg-secondary/20 text-secondary"
                      )}
                    >
                      {coin.change}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex items-center gap-3">
          <Settings2 className="h-5 w-5 text-muted-foreground" />
          <ExternalLink className="h-5 w-5 text-muted-foreground" />
        </div>
      </div>
    </header>
  );
}
