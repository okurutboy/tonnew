"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Settings2,
  ExternalLink,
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
import { getTradingCoins, getAllCoinSymbols } from "@/lib/coins";
import { useMultipleBinanceWebSockets } from "@/hooks/use-multiple-binance-websockets";

// Export COINS for backward compatibility - uses single source of truth
export const COINS = getTradingCoins();

interface TradingHeaderProps {
  selectedCoin: Coin;
  livePrice: number;
  liveChange: number;
  liveVolume?: string;
  isLoading?: boolean;
}

export function TradingHeader({ selectedCoin, livePrice, liveChange, liveVolume, isLoading }: TradingHeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const router = useRouter();
  const setSelectedCoin = useCoinStore((state) => state.setSelectedCoin);

  // Preload all coins data for fast dropdown display
  const allSymbols = getAllCoinSymbols();
  const { data: allCoinsData } = useMultipleBinanceWebSockets(allSymbols);

  const handleCoinSelect = (coin: Coin) => {
    setSelectedCoin(coin);
    setDropdownOpen(false);
    // Navigate to the new coin's trade page
    router.push(`/trade/${coin.symbol.toLowerCase()}`);
  };

  return (
    <div className="flex flex-col border-b border-border/50 bg-background/95 backdrop-blur">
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
                  {isLoading || livePrice === 0 ? (
                    <div className="h-4 w-20 bg-muted animate-pulse rounded" />
                  ) : (
                    <span className="font-bold text-accent">
                      ${livePrice.toLocaleString(undefined, {
                        maximumFractionDigits: livePrice < 1 ? 4 : 2,
                        minimumFractionDigits: 2
                      })}
                    </span>
                  )}
                  {isLoading || livePrice === 0 ? (
                    <div className="h-4 w-16 bg-muted animate-pulse rounded" />
                  ) : (
                    <span
                      className={cn(
                        "font-medium",
                        liveChange >= 0 ? "text-primary" : "text-red-500"
                      )}
                    >
                      {liveChange >= 0 ? "▲" : "▼"}{" "}
                      {Math.abs(liveChange).toFixed(2)}%
                    </span>
                  )}
                  {isLoading || !liveVolume ? (
                    <div className="h-4 w-16 bg-muted animate-pulse rounded" />
                  ) : (
                    <span className="text-muted-foreground">
                      Vol: {liveVolume}
                    </span>
                  )}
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
          >
            <div className="max-h-64 overflow-y-auto">
              {COINS.map((coin) => {
                const coinLiveData = allCoinsData[coin.symbol];
                const coinPrice = coinLiveData?.price || 0;
                const coinChange = coinLiveData?.changePercent || 0;
                const isCoinLoading = !coinLiveData;
                const isPositive = coinChange >= 0;

                return (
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
                      {isCoinLoading ? (
                        <div className="h-3 w-12 bg-muted animate-pulse rounded" />
                      ) : (
                        <span className="text-xs font-bold text-accent">
                          ${coinPrice > 0
                            ? coinPrice < 1
                              ? coinPrice.toFixed(4)
                              : coinPrice.toFixed(2)
                            : "0.00"
                          }
                        </span>
                      )}
                      {isCoinLoading ? (
                        <div className="h-3 w-10 bg-muted animate-pulse rounded" />
                      ) : (
                        <span
                          className={cn(
                            "text-[9px] font-bold px-1 py-0.5 rounded",
                            isPositive
                              ? "bg-primary/20 text-primary"
                              : "bg-red-500/20 text-red-500"
                          )}
                        >
                          {coinChange >= 0 ? "+" : ""}{coinChange.toFixed(2)}%
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex items-center gap-3">
          <Settings2 className="h-5 w-5 text-muted-foreground" />
          <ExternalLink className="h-5 w-5 text-muted-foreground" />
        </div>
      </div>
    </div>
  );
}
