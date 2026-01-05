"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Bell,
  ArrowUp,
  ArrowDown,
  Home as HomeIcon,
  Wallet,
  ArrowLeftRight,
  BarChart3,
  Settings,
  Filter,
  Send,
  TrendingUp,
  TrendingDown,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

// Extended market data with more coins
const MARKET_DATA: Array<{
  symbol: string;
  name: string;
  price: string;
  change: string;
  changePercent: string;
  trend: "up" | "down";
  icon: string;
  marketCap: string;
}> = [
    {
      symbol: "BTC",
      name: "Bitcoin",
      price: "32,811.00",
      change: "-761.1",
      changePercent: "-2.27%",
      trend: "down",
      icon: "₿",
      marketCap: "$2.1T",
    },
    {
      symbol: "ETH",
      name: "Ethereum",
      price: "2,489.10",
      change: "+102.2",
      changePercent: "+3.95%",
      trend: "up",
      icon: "Ξ",
      marketCap: "$468B",
    },
    {
      symbol: "USDT",
      name: "Tether",
      price: "1.00",
      change: "-0.1",
      changePercent: "-0.1%",
      trend: "down",
      icon: "₮",
      marketCap: "$95B",
    },
    {
      symbol: "SOL",
      name: "Solana",
      price: "184.42",
      change: "+8.5",
      changePercent: "+4.82%",
      trend: "up",
      icon: "◎",
      marketCap: "$82.5B",
    },
    {
      symbol: "BNB",
      name: "BNB",
      price: "612.30",
      change: "-12.4",
      changePercent: "-1.98%",
      trend: "down",
      icon: "BNB",
      marketCap: "$92B",
    },
    {
      symbol: "ADA",
      name: "Cardano",
      price: "0.52",
      change: "+0.03",
      changePercent: "+6.12%",
      trend: "up",
      icon: "ADA",
      marketCap: "$18.5B",
    },
    {
      symbol: "XRP",
      name: "Ripple",
      price: "0.64",
      change: "-0.02",
      changePercent: "-3.03%",
      trend: "down",
      icon: "XRP",
      marketCap: "$35B",
    },
    {
      symbol: "DOGE",
      name: "Dogecoin",
      price: "0.15",
      change: "+0.01",
      changePercent: "+7.14%",
      trend: "up",
      icon: "DOGE",
      marketCap: "$21B",
    },
  ];

// User's portfolio holdings
const PORTFOLIO_HOLDINGS: Array<{
  symbol: string;
  name: string;
  amount: string;
  value: string;
  change: string;
  trend: "up" | "down";
  icon: string;
}> = [
    {
      symbol: "BTC",
      name: "Bitcoin",
      amount: "0.125",
      value: "$4,101.38",
      change: "+2.5%",
      trend: "up",
      icon: "₿",
    },
    {
      symbol: "ETH",
      name: "Ethereum",
      amount: "0.47",
      value: "$1,169.88",
      change: "-1.2%",
      trend: "down",
      icon: "Ξ",
    },
  ];

// Simple sparkline component with jagged trend line
function Sparkline({ trend }: { trend: "up" | "down" }) {
  const points = trend === "up"
    ? "0,14 3,12 5,10 7,8 9,6 11,4 13,3 15,2 17,1 20,0"
    : "0,2 3,4 5,6 7,8 9,10 11,12 13,13 15,14 17,15 20,16";

  const color = trend === "up"
    ? "oklch(0.75 0.15 150)" // Primary green
    : "oklch(0.65 0.18 30)"; // Secondary red/orange

  return (
    <svg
      width="40"
      height="16"
      viewBox="0 0 40 16"
      className="overflow-visible"
    >
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Home() {
  const totalPortfolioValue = "$5,271.39";
  const portfolioChange = "+130.62%";
  const portfolioChangeAmount = "+$2,979.23";

  return (
    <main className="flex min-h-screen flex-col bg-background text-foreground max-w-md mx-auto border-x border-border/50 pb-20">
      {/* User Profile and Portfolio Section */}
      <div className="p-4 space-y-4">
        {/* Top Bar - Profile and Notifications */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12 border-2 border-primary/30">
              <AvatarImage src="/placeholder-user.jpg" alt="User" />
              <AvatarFallback className="bg-primary/20 text-primary font-bold">
                TT
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="font-semibold text-sm">Tyrone Tremblay</div>
              <div className="text-xs text-muted-foreground">
                hello@tyrone.com
              </div>
            </div>
          </div>
          <div className="relative">
            <Bell className="h-5 w-5 text-muted-foreground hover:text-primary transition-colors cursor-pointer" />
            <div className="absolute -top-1 -right-1 h-2 w-2 bg-secondary rounded-full ring-2 ring-background" />
          </div>
        </div>

        {/* Portfolio Summary Card */}
        <Card className="bg-gradient-to-br from-card to-card/80 border-primary/20 p-4 space-y-3">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">
            Total Portfolio Value
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-3xl font-bold">{totalPortfolioValue}</div>
            <div className="text-right">
              <div className="text-sm font-semibold text-primary flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                {portfolioChange}
              </div>
              <div className="text-xs text-primary">{portfolioChangeAmount}</div>
            </div>
          </div>
        </Card>

        {/* Action Buttons - Deposit, Send, Withdraw */}
        <div className="grid grid-cols-3 gap-2">
          <Button
            variant="outline"
            className="h-12 border-border/50 hover:bg-primary/10 hover:border-primary/50 transition-all group"
          >
            <ArrowDown className="h-4 w-4 mr-2 group-hover:text-primary transition-colors" />
            <span className="text-xs font-medium">Deposit</span>
          </Button>
          <Button
            variant="outline"
            className="h-12 border-border/50 hover:bg-accent/10 hover:border-accent/50 transition-all group"
          >
            <Send className="h-4 w-4 mr-2 group-hover:text-accent transition-colors" />
            <span className="text-xs font-medium">Send</span>
          </Button>
          <Button
            variant="outline"
            className="h-12 border-border/50 hover:bg-secondary/10 hover:border-secondary/50 transition-all group"
          >
            <ArrowUp className="h-4 w-4 mr-2 group-hover:text-secondary transition-colors" />
            <span className="text-xs font-medium">Withdraw</span>
          </Button>
        </div>
      </div>

      {/* My Portfolio Section */}
      <div className="px-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">My Portfolio</h2>
          <Link
            href="/portfolio"
            className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
          >
            View All
            <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="space-y-2">
          {PORTFOLIO_HOLDINGS.map((holding) => {
            const isPositive = holding.change.startsWith("+");
            const trendColor = isPositive ? "text-primary" : "text-secondary";

            return (
              <Card
                key={holding.symbol}
                className="p-3 border-border/50 hover:bg-muted/30 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 border border-primary/30">
                      <span className="text-lg font-bold text-primary">
                        {holding.icon}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <div className="font-semibold text-sm">{holding.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {holding.symbol}
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {holding.amount} {holding.symbol}
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-bold">{holding.value}</div>
                    <div className={cn("text-xs font-medium", trendColor)}>
                      {holding.change}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Promotional Banner */}
      <div className="px-4 mb-4">
        <Card className="bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 border-primary/20 p-4 relative overflow-hidden">
          <div className="relative z-10 text-center text-sm font-medium">
            Invite a friend, both receive $10 in BTC
          </div>
          <div className="absolute inset-0 opacity-[0.03]">
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 300 80"
              preserveAspectRatio="none"
              className="absolute inset-0"
            >
              <path
                d="M0,40 Q75,20 150,40 T300,40"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M0,50 Q75,30 150,50 T300,50"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
          </div>
        </Card>
      </div>

      {/* Market Section */}
      <div className="flex-1 px-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold">Market</h2>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground hover:text-primary transition-colors cursor-pointer" />
          </div>
        </div>

        <div className="space-y-2 pb-4">
          {MARKET_DATA.map((coin) => {
            const isPositive = coin.change.startsWith("+");
            const trendColor = isPositive ? "text-primary" : "text-secondary";

            return (
              <Link
                key={coin.symbol}
                href={`/trade/${coin.symbol.toLowerCase()}`}
              >
                <Card className="p-4 border-border/50 hover:bg-muted/30 hover:border-primary/30 transition-all cursor-pointer group">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {/* Coin Icon */}
                      <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 border border-primary/30 group-hover:border-primary/60 transition-colors">
                        <span className="text-lg font-bold text-primary">
                          {coin.icon}
                        </span>
                      </div>

                      {/* Coin Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <div className="font-semibold text-sm">{coin.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {coin.symbol}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <div className="text-sm font-bold">
                            ${coin.price}
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            {coin.marketCap}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Price Change and Trend */}
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <div className="text-right">
                        <div className={cn("text-sm font-semibold", trendColor)}>
                          {coin.change}
                        </div>
                        <div className={cn("text-xs font-medium", trendColor)}>
                          {coin.changePercent}
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        <Sparkline trend={coin.trend} />
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md border-t border-border/50 bg-background/95 backdrop-blur z-50">
        <div className="flex items-center justify-around px-2 py-2">
          <Link
            href="/"
            className="flex flex-col items-center gap-1 px-3 py-2 rounded-lg hover:bg-muted/30 transition-colors"
          >
            <HomeIcon className="h-5 w-5 text-primary" />
            <span className="text-xs font-medium text-primary">Home</span>
          </Link>
          <Link
            href="/wallet"
            className="flex flex-col items-center gap-1 px-3 py-2 rounded-lg hover:bg-muted/30 transition-colors"
          >
            <Wallet className="h-5 w-5 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground">
              Wallet
            </span>
          </Link>
          <Link
            href="/trade"
            className="flex items-center justify-center h-14 w-14 rounded-full bg-secondary hover:bg-secondary/90 transition-colors shadow-lg -mt-2"
          >
            <ArrowLeftRight className="h-6 w-6 text-secondary-foreground" />
          </Link>
          <Link
            href="/analytics"
            className="flex flex-col items-center gap-1 px-3 py-2 rounded-lg hover:bg-muted/30 transition-colors"
          >
            <BarChart3 className="h-5 w-5 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground">
              Analytics
            </span>
          </Link>
          <Link
            href="/settings"
            className="flex flex-col items-center gap-1 px-3 py-2 rounded-lg hover:bg-muted/30 transition-colors"
          >
            <Settings className="h-5 w-5 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground">
              Settings
            </span>
          </Link>
        </div>
      </div>
    </main>
  );
}
