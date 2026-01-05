"use client";

import { GlobalHeader } from "@/components/global-header";
import { PortfolioSummary } from "@/components/home/portfolio-summary";
import { PortfolioCard } from "@/components/home/portfolio-card";
import { WatchlistItem } from "@/components/home/watchlist-item";
import { Sparkline } from "@/components/home/sparkline";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";
import Image from "next/image";
import {
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Star,
  Hexagon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getMarketCoins, getAllCoinSymbols, getCoinBySymbol } from "@/lib/coins";
import { useMultipleBinanceWebSockets } from "@/hooks/use-multiple-binance-websockets";
import { useBalanceStore } from "@/lib/balance-store";

// Get market coins from single source of truth
const CRYPTO_COINS = getMarketCoins();

// Portfolio holdings - using coin data from constants
const PORTFOLIO_HOLDINGS = [
  {
    symbol: "BTC",
    name: getCoinBySymbol("BTC")?.name || "Bitcoin",
    amount: "0.125",
    value: "$13,408.32",
    change: "+2.5%",
    trend: "up" as const,
    icon: getCoinBySymbol("BTC")?.icon || "₿",
  },
  {
    symbol: "ETH",
    name: getCoinBySymbol("ETH")?.name || "Ethereum",
    amount: "3.47",
    value: "$13,332.26",
    change: "+1.8%",
    trend: "up" as const,
    icon: getCoinBySymbol("ETH")?.icon || "Ξ",
  },
  {
    symbol: "SOL",
    name: getCoinBySymbol("SOL")?.name || "Solana",
    amount: "45.2",
    value: "$8,335.78",
    trend: "up" as const,
    change: "+4.2%",
    icon: getCoinBySymbol("SOL")?.icon || "◎",
  },
];

// Trending coins (top gainers) - using coin data from constants
// Get top 3 coins with positive trends from ALL_COINS
const TRENDING_COINS = ["ADA", "SOL", "ETH"].map((symbol) => {
  const coin = getCoinBySymbol(symbol);
  if (!coin) return null;

  return {
    symbol: coin.symbol,
    name: coin.name,
    price: coin.price ? `$${coin.price}` : "$0.00",
    change: coin.change || "+0.00%",
    trend: (coin.trend || "up") as "up" | "down",
    icon: coin.icon,
    logoUrl: coin.logoUrl,
  };
}).filter(Boolean) as Array<{
  symbol: string;
  name: string;
  price: string;
  change: string;
  trend: "up" | "down";
  icon: string;
  logoUrl?: string;
}>;

export default function Home() {
  const getFormattedTotalBalance = useBalanceStore((state) => state.getFormattedTotalBalance);
  const totalPortfolioValue = getFormattedTotalBalance();
  const portfolioChange = "+8.78%";
  const portfolioChangeAmount = "+$2,979.23";

  // Get all symbols for live data from single source of truth
  const allSymbols = getAllCoinSymbols();

  // Use multiple WebSocket connections for all coins
  const { data: liveData, isLoading } = useMultipleBinanceWebSockets(allSymbols);

  return (
    <main className="flex min-h-screen flex-col bg-background text-foreground max-w-md mx-auto border-x border-border/50 pb-20">
      {/* Global Header */}
      <GlobalHeader
        userName="Dianne Russell"
        userId="492-482-923"
        avatarUrl="/placeholder-user.jpg"
        avatarFallback="DR"
      />

      {/* Total Portfolio Section */}
      <div className="py-6">
        <PortfolioSummary
          totalValue={totalPortfolioValue}
          changeAmount={portfolioChangeAmount}
          changePercent={portfolioChange}
        />
      </div>

      {/* Quick Stats */}
      <div className="px-4 mb-6">
        <div className="grid grid-cols-3 gap-3">
          {/* 24h Volume */}
          <Card className="p-4 bg-gradient-to-br from-primary/10 via-primary/5 to-muted/40 border-primary/20 hover:border-primary/40 transition-all relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-16 h-16 bg-primary/10 rounded-full blur-xl -mr-8 -mt-8 group-hover:bg-primary/20 transition-colors" />
            <div className="relative z-10">
              <div className="text-[10px] text-muted-foreground mb-1.5 font-medium">24h Volume</div>
              <div className="text-sm font-bold">$68.9B</div>
            </div>
          </Card>

          {/* Market Cap */}
          <Card className="p-4 bg-gradient-to-br from-accent/10 via-accent/5 to-muted/40 border-accent/20 hover:border-accent/40 transition-all relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-16 h-16 bg-accent/10 rounded-full blur-xl -mr-8 -mt-8 group-hover:bg-accent/20 transition-colors" />
            <div className="relative z-10">
              <div className="text-[10px] text-muted-foreground mb-1.5 font-medium">Market Cap</div>
              <div className="text-sm font-bold">$2.8T</div>
            </div>
          </Card>

          {/* Active Pairs */}
          <Card className="p-4 bg-gradient-to-br from-primary/10 via-primary/5 to-muted/40 border-primary/20 hover:border-primary/40 transition-all relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-16 h-16 bg-primary/10 rounded-full blur-xl -mr-8 -mt-8 group-hover:bg-primary/20 transition-colors" />
            <div className="relative z-10">
              <div className="text-[10px] text-muted-foreground mb-1.5 font-medium">Active Pairs</div>
              <div className="text-sm font-bold">1,247</div>
            </div>
          </Card>
        </div>
      </div>

      {/* My Portfolio Section */}
      <div className="px-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">My Portfolio</h2>
          <Link
            href="/portfolio"
            className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
          >
            Show All
            <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory">
          {PORTFOLIO_HOLDINGS.map((holding) => (
            <Link
              key={holding.symbol}
              href={`/trade/${holding.symbol.toLowerCase()}`}
              className="flex-shrink-0 snap-center"
            >
              <PortfolioCard
                symbol={holding.symbol}
                name={holding.name}
                price={holding.value}
                change={holding.change}
                trend={holding.trend}
                logo={
                  <div className="h-14 w-14 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
                    <span className="text-xl font-bold text-primary">
                      {holding.icon}
                    </span>
                  </div>
                }
              />
            </Link>
          ))}
        </div>
      </div>

      {/* Trending Coins Section */}
      <div className="px-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold">Trending</h2>
          </div>
          <Link
            href="/trending"
            className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
          >
            View All
            <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory">
          {TRENDING_COINS.map((coin) => {
            const liveCoinData = liveData[coin.symbol];
            const price = liveCoinData?.price || 0;
            const changePercent = liveCoinData?.changePercent || 0;

            const isPositive = changePercent >= 0;
            const trendColor = isPositive ? "text-primary" : "text-red-500";

            const formattedPrice = price > 0
              ? price < 1
                ? `$${price.toLocaleString(undefined, { maximumFractionDigits: 4, minimumFractionDigits: 2 })}`
                : `$${price.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`
              : coin.price;

            const formattedChange = changePercent !== 0
              ? `${changePercent >= 0 ? '+' : ''}${changePercent.toFixed(2)}%`
              : coin.change;

            return (
              <Link
                key={coin.symbol}
                href={`/trade/${coin.symbol.toLowerCase()}`}
                className="flex-shrink-0 snap-center"
              >
                <Card className={cn(
                  "p-4 border-border/50 hover:border-primary/30 transition-all min-w-[160px] relative overflow-hidden",
                  isPositive
                    ? "bg-gradient-to-br from-primary/10 via-primary/5 to-muted/40"
                    : "bg-gradient-to-br from-red-500/10 via-red-500/5 to-muted/40"
                )}>
                  {/* Background Visual Effects */}
                  <div className="absolute inset-0 pointer-events-none">
                    <div className={cn(
                      "absolute top-0 right-0 w-20 h-20 rounded-full blur-xl opacity-20",
                      isPositive ? "bg-primary/15" : "bg-red-500/15"
                    )} />
                  </div>

                  <div className="relative z-10 space-y-3">
                    {/* Top: Logo and Symbol */}
                    <div className="flex items-center justify-between">
                      {coin.logoUrl ? (
                        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center border border-border/50 overflow-hidden flex-shrink-0">
                          <Image
                            src={coin.logoUrl}
                            alt={coin.name}
                            width={40}
                            height={40}
                            className="w-full h-full object-cover"
                            unoptimized
                          />
                        </div>
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30">
                          <span className="text-base font-bold text-primary">
                            {coin.icon}
                          </span>
                        </div>
                      )}
                      <div className="text-right">
                        <div className="text-xs font-semibold">{coin.symbol}</div>
                        <div className="text-[9px] text-muted-foreground mt-0.5">
                          {coin.name}
                        </div>
                      </div>
                    </div>

                    {/* Bottom: Price and Change */}
                    <div className="space-y-1">
                      <div className="text-sm font-bold">
                        {isLoading && !liveCoinData ? "Loading..." : formattedPrice}
                      </div>
                      <div className={cn("text-xs font-medium flex items-center gap-1", trendColor)}>
                        {isPositive ? (
                          <TrendingUp className={cn("h-3 w-3", trendColor)} />
                        ) : (
                          <TrendingDown className={cn("h-3 w-3", trendColor)} />
                        )}
                        {isLoading && !liveCoinData ? "..." : formattedChange}
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Market Section - All Coins */}
      <div className="px-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Market</h2>
          <Link
            href="/market"
            className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
          >
            Show All
            <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="space-y-3">
          {CRYPTO_COINS.map((coin) => {
            const liveCoinData = liveData[coin.symbol];
            const price = liveCoinData?.price || 0;
            const changePercent = liveCoinData?.changePercent || 0;
            const volume = liveCoinData?.volume || coin.volume;

            const isPositive = changePercent >= 0;
            const trendColor = isPositive ? "text-primary" : "text-red-500";
            const trend = isPositive ? "up" as const : "down" as const;

            const formattedPrice = price > 0
              ? price < 1
                ? `$${price.toLocaleString(undefined, { maximumFractionDigits: 4, minimumFractionDigits: 2 })}`
                : `$${price.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`
              : coin.price;

            const formattedChange = changePercent !== 0
              ? `${changePercent >= 0 ? '+' : ''}${changePercent.toFixed(2)}%`
              : coin.change;

            const changeAmount = price > 0 && liveCoinData
              ? `${changePercent >= 0 ? '+' : ''}${(price * changePercent / 100).toLocaleString(undefined, { maximumFractionDigits: 2 })}`
              : coin.changeAmount;

            return (
              <Link
                key={coin.symbol}
                href={`/trade/${coin.symbol.toLowerCase()}`}
              >
                <Card className="p-4 bg-muted/40 border-border/50 hover:bg-muted/60 hover:border-primary/30 transition-all cursor-pointer group my-2">
                  <div className="flex items-center justify-between gap-4">
                    {/* Left Section */}
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {/* Coin Icon/Logo */}
                      {coin.logoUrl ? (
                        <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center flex-shrink-0 border border-border/50 overflow-hidden">
                          <Image
                            src={coin.logoUrl}
                            alt={coin.name}
                            width={48}
                            height={48}
                            className="w-full h-full object-cover"
                            unoptimized
                          />
                        </div>
                      ) : (
                        <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center flex-shrink-0 border border-border/50">
                          <span className="text-xl font-bold text-primary">
                            {coin.icon}
                          </span>
                        </div>
                      )}

                      {/* Coin Info */}
                      <div className="flex-1 min-w-0">
                        {/* Top Row: Symbol, Star, Badge */}
                        <div className="flex items-center gap-2 mb-1">
                          <div className="font-bold text-base text-foreground">{coin.symbol}</div>
                          <Star className="h-4 w-4 text-muted-foreground hover:text-primary transition-colors cursor-pointer" />
                          <div className="px-2 py-0.5 rounded bg-primary/20 border border-primary/30">
                            <span className="text-[9px] font-medium text-primary">NATIVE</span>
                          </div>
                        </div>

                        {/* Middle Row: Name with dot and Trading Pair */}
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                          <span className="text-xs text-muted-foreground">{coin.name}</span>
                          <span className="text-xs text-muted-foreground">•</span>
                          <span className="text-xs text-muted-foreground">{coin.symbol}/USDT</span>
                        </div>

                        {/* Bottom Row: Volume */}
                        <div className="flex items-center gap-1.5">
                          <Hexagon className="h-3 w-3 text-primary" />
                          <span className="text-[10px] text-muted-foreground">Volume:</span>
                          <span className="text-[10px] font-medium text-primary">High</span>
                        </div>
                      </div>
                    </div>

                    {/* Right Section */}
                    <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                      {/* Price */}
                      <div className="text-lg font-bold text-foreground">
                        {isLoading && !liveCoinData ? "Loading..." : formattedPrice}
                      </div>

                      {/* Price Change */}
                      <div className={cn("flex items-center gap-1 text-sm font-medium", trendColor)}>
                        {isPositive ? (
                          <TrendingUp className="h-4 w-4" />
                        ) : (
                          <TrendingDown className="h-4 w-4" />
                        )}
                        <span>
                          {isLoading && !liveCoinData ? "..." : changeAmount}
                        </span>
                        <span className="text-xs">
                          ({isLoading && !liveCoinData ? "..." : formattedChange})
                        </span>
                      </div>

                      {/* 24h Volume */}
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-[10px] text-muted-foreground">24h:</span>
                        <span className="text-[10px] font-medium text-foreground">
                          {isLoading && !liveCoinData ? "..." : `$${volume}`}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}
