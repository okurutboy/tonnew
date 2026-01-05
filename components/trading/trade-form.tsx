"use client";

import { useState, useEffect } from "react";
import { ChevronDown, ArrowDownUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { type Coin } from "@/lib/store";
import { useOrdersStore } from "@/lib/orders-store";
import { useBalanceStore } from "@/lib/balance-store";

interface TradeFormProps {
  selectedCoin: Coin;
  livePrice: number;
  liveChange: number;
  onPriceClick?: (price: number) => void;
  selectedPrice?: number | null;
  isLoading?: boolean;
}

export function TradeForm({
  selectedCoin,
  livePrice,
  liveChange,
  onPriceClick,
  selectedPrice,
  isLoading,
}: TradeFormProps) {
  // Initialize amount based on available balance and slider (10% default)
  const [amount, setAmount] = useState(() => {
    // Will be updated when availableBalance is available
    return "0";
  });
  const [orderType, setOrderType] = useState("Limit");
  const [price, setPrice] = useState(0);
  const [timeInForce, setTimeInForce] = useState("GTC");
  const [leverageValue, setLeverageValue] = useState(1);
  const [sliderValue, setSliderValue] = useState(10);
  // Always use USDT for amount input
  const useSecondaryCurrency = true;
  const [activeTab, setActiveTab] = useState("buy");

  // Get balance store values
  const addOrder = useOrdersStore((state) => state.addOrder);
  const availableBalance = useBalanceStore((state) => state.availableBalance);
  const getFormattedAvailableBalance = useBalanceStore((state) => state.getFormattedAvailableBalance);

  // Update price when livePrice changes from WebSocket (only if valid)
  useEffect(() => {
    if (livePrice > 0 && !selectedPrice) {
      setPrice(livePrice);
    }
  }, [livePrice, selectedPrice]);

  // Update price when selectedPrice changes from order book click
  useEffect(() => {
    if (selectedPrice !== null && selectedPrice !== undefined) {
      setPrice(selectedPrice);
    }
  }, [selectedPrice]);

  // Initialize amount based on available balance and default slider value (10%)
  useEffect(() => {
    if (availableBalance > 0 && (amount === "0" || amount === "") && !isLoading && livePrice > 0) {
      const initialAmount = ((availableBalance * sliderValue) / 100).toFixed(2);
      setAmount(initialAmount);
    }
  }, [availableBalance, sliderValue, isLoading, livePrice, amount]);

  const leverageOptions = [1, 2, 5, 10, 20, 50, 100];
  const leverage = leverageOptions[leverageValue] || 1;

  const handleBuy = () => {
    if (isLoading || livePrice === 0 || !amount || Number.parseFloat(amount) === 0) return;

    // Amount input represents margin in USDT
    const margin = Number.parseFloat(amount);
    const totalValue = margin * leverage; // Total position value = margin * leverage
    const orderPrice = orderType === "Market" ? livePrice : price;
    const orderAmount = totalValue / orderPrice; // Convert total value to coin units

    // Pass current price to check if order should be filled immediately
    addOrder({
      symbol: selectedCoin.symbol,
      name: selectedCoin.name,
      type: "buy",
      orderType: orderType as "Limit" | "Market",
      amount: orderAmount,
      price: orderPrice,
      leverage: leverage,
      margin: margin,
      totalValue: totalValue,
    }, livePrice);
  };

  const handleSell = () => {
    if (isLoading || livePrice === 0 || !amount || Number.parseFloat(amount) === 0) return;

    // Amount input represents margin in USDT
    const margin = Number.parseFloat(amount);
    const totalValue = margin * leverage; // Total position value = margin * leverage
    const orderPrice = orderType === "Market" ? livePrice : price;
    const orderAmount = totalValue / orderPrice; // Convert total value to coin units

    // Pass current price to check if order should be filled immediately
    addOrder({
      symbol: selectedCoin.symbol,
      name: selectedCoin.name,
      type: "sell",
      orderType: orderType as "Limit" | "Market",
      amount: orderAmount,
      price: orderPrice,
      leverage: leverage,
      margin: margin,
      totalValue: totalValue,
    }, livePrice);
  };

  // Currency switching removed - always use USDT

  return (
    <div className="flex-1 flex flex-col gap-3 max-w-[62%]">
      {/* Order Type and Time in Force Selectors */}
      <div className="flex gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="flex-1 flex items-center justify-between rounded bg-muted/40 p-2 border border-border/50 cursor-pointer hover:bg-muted/60 transition-colors">
              <span className="font-bold">{orderType}</span>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-40 bg-card border-border shadow-2xl z-[100]">
            {["Limit", "Market", "Stop-Limit", "Conditional"].map((type) => (
              <DropdownMenuItem
                key={type}
                onClick={() => {
                  setOrderType(type);
                  if (type === "Market") setAmount("0");
                }}
                className="text-xs py-2.5 font-bold cursor-pointer"
              >
                {type}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Time in Force Selector */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="flex-1 flex items-center justify-between rounded bg-muted/40 p-2 border border-border/50 cursor-pointer hover:bg-muted/60 transition-colors">
              <span className="text-[11px] font-bold text-muted-foreground">
                TIF:
              </span>
              <span className="font-bold">{timeInForce}</span>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-40 bg-card border-border shadow-2xl z-[100]">
            {["GTC", "IOC", "FOK", "PO"].map((tif) => (
              <DropdownMenuItem
                key={tif}
                onClick={() => setTimeInForce(tif)}
                className="text-xs py-2.5 font-bold cursor-pointer justify-between"
              >
                <span>{tif}</span>
                <span className="text-[10px] text-muted-foreground ml-2">
                  {tif === "GTC" && "Good-Till-Cancel"}
                  {tif === "IOC" && "Immediate-or-Cancel"}
                  {tif === "FOK" && "Fill-or-Kill"}
                  {tif === "PO" && "Post-Only"}
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Price Input */}
      <div className="flex flex-col gap-1">
        <div className="text-[10px] text-muted-foreground uppercase">
          Price (USDT)
        </div>
        <div className="relative group">
          <Input
            type="number"
            value={price.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
            onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
            disabled={orderType === "Market"}
            className={cn(
              "bg-muted/20 border-border/50 h-10 font-bold text-base focus-visible:ring-primary/50",
              orderType === "Market" && "bg-muted/10 text-muted-foreground"
            )}
          />
          {orderType === "Market" && (
            <div className="absolute inset-0 flex items-center text-muted-foreground text-sm font-semibold rounded pointer-events-none">
              Market Price
            </div>
          )}
        </div>
        <div className="flex items-center gap-1 text-[11px] text-muted-foreground mt-0.5">
          <span
            className={cn(liveChange >= 0 ? "text-primary" : "text-secondary")}
          >
            {liveChange >= 0 ? "+" : ""}
            {liveChange.toFixed(2)}%
          </span>
          <ChevronDown className="h-3 w-3" />
        </div>
      </div>

      {/* Amount Input with Leverage */}
      <div className="flex flex-col gap-1">
        <div className="flex justify-between items-center">
          <div className="text-[10px] text-muted-foreground uppercase">
            Amount (USDT)
          </div>
          <div className="text-[10px] text-muted-foreground">
            Avl : <span className="text-accent font-bold ml-1">{getFormattedAvailableBalance()}</span>
          </div>
        </div>
        <div className="flex gap-2 items-end">
          {/* Leverage Slider */}
          <div className="flex-1 flex flex-col gap-1">
            <div className="text-[10px] text-muted-foreground uppercase">
              Leverage
            </div>
            <div
              className="relative h-5 flex items-center group cursor-pointer"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const percent = Math.round(
                  ((e.clientX - rect.left) / rect.width) * 100
                );
                const index = Math.round(
                  (percent / 100) * (leverageOptions.length - 1)
                );
                setLeverageValue(
                  Math.max(0, Math.min(leverageOptions.length - 1, index))
                );
              }}
            >
              <div className="absolute w-full h-0.5 bg-muted/40 rounded-full" />
              <div
                className="absolute h-0.5 rounded-full bg-primary"
                style={{
                  width: `${(leverageValue / (leverageOptions.length - 1)) * 100
                    }%`,
                }}
              />
              <div
                className="absolute h-3 w-3 rounded-full border-2 border-primary bg-background -translate-x-1/2 shadow-lg group-hover:scale-110 transition-transform z-10"
                style={{
                  left: `${(leverageValue / (leverageOptions.length - 1)) * 100
                    }%`,
                }}
              />
              <div className="absolute w-full flex justify-between px-0">
                {leverageOptions.map((_, i) => (
                  <div
                    key={i}
                    onClick={(e) => {
                      e.stopPropagation();
                      setLeverageValue(i);
                    }}
                    className={cn(
                      "h-1.5 w-1.5 rounded-full z-0 transition-colors cursor-pointer",
                      i <= leverageValue
                        ? "bg-primary"
                        : "bg-muted-foreground/30"
                    )}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Leverage Display */}
          <div className="h-10 flex items-center justify-center px-3 rounded bg-muted/40 border border-border/50 min-w-14">
            <span className="text-xs font-bold text-accent">
              {leverageOptions[leverageValue]}x
            </span>
          </div>
        </div>

        {/* Amount Input */}
        <div className="relative flex-1">
          <Input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="bg-muted/20 border-border/50 h-10 font-bold text-base pr-16"
          />
          <div className="absolute right-2 top-1.5 flex items-center h-7">
            <span className="text-[11px] font-bold text-muted-foreground">
              USDT
            </span>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center text-[11px]">
          <span className="text-accent font-bold uppercase">
            {Number.parseFloat(amount || "0").toFixed(2)} USDT{" "}
            <span className="text-muted-foreground font-normal">
              / {sliderValue}%
            </span>
          </span>
          <span className="text-muted-foreground uppercase cursor-pointer hover:text-foreground">
            Max
          </span>
        </div>

        <div
          className="relative h-6 flex items-center group cursor-pointer"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = Math.round(
              ((e.clientX - rect.left) / rect.width) * 100
            );
            const newPercent = Math.max(0, Math.min(100, percent));
            setSliderValue(newPercent);
            // Auto-adjust amount based on available balance (in USDT)
            if (isLoading || livePrice === 0) return; // Don't adjust if price not loaded
            const newAmount = ((availableBalance * newPercent) / 100).toFixed(2);
            setAmount(newAmount);
          }}
        >
          <div className="absolute w-full h-0.5 bg-muted/40 rounded-full" />
          <div
            className={cn(
              "absolute h-0.5 rounded-full",
              activeTab === "buy" ? "bg-primary" : "bg-secondary"
            )}
            style={{ width: `${sliderValue}%` }}
          />
          <div
            className={cn(
              "absolute h-3.5 w-3.5 rounded-full border-2 bg-background -translate-x-1/2 shadow-lg group-hover:scale-110 transition-transform z-10",
              activeTab === "buy" ? "border-primary" : "border-secondary"
            )}
            style={{ left: `${sliderValue}%` }}
          />
          <div className="absolute w-full flex justify-between px-0.5">
            {[0, 25, 50, 75, 100].map((i) => (
              <div
                key={i}
                onClick={(e) => {
                  e.stopPropagation();
                  setSliderValue(i);
                  // Auto-adjust amount based on available balance (in USDT)
                  if (isLoading || livePrice === 0) return;
                  const newAmount = ((availableBalance * i) / 100).toFixed(2);
                  setAmount(newAmount);
                }}
                className={cn(
                  "h-1.5 w-1.5 rounded-full z-0 transition-colors",
                  i <= sliderValue
                    ? activeTab === "buy"
                      ? "bg-primary"
                      : "bg-secondary"
                    : "bg-muted-foreground/30"
                )}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Buy and Sell Buttons */}
      <div className="flex flex-col gap-2">
        <Button
          onClick={() => {
            setActiveTab("buy");
            handleBuy();
          }}
          className={cn(
            "w-full text-background font-bold h-12 rounded text-base transition-all active:scale-[0.98]",
            "bg-primary hover:bg-primary/90"
          )}
        >
          Buy {selectedCoin.symbol}
        </Button>

        <div className="flex flex-col gap-1.5 text-[10px]">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Max Cost</span>
            {isLoading || livePrice === 0 ? (
              <div className="h-4 w-16 bg-muted animate-pulse rounded" />
            ) : (
              <span className="font-bold text-foreground">
                {(Number.parseFloat(amount || "0") * livePrice).toFixed(2)} USDT
              </span>
            )}
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Entry Price</span>
            {isLoading || livePrice === 0 ? (
              <div className="h-4 w-16 bg-muted animate-pulse rounded" />
            ) : (
              <span className="font-bold text-foreground">
                {livePrice.toFixed(2)} USDT
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Sell Button Section */}
      <div className="flex flex-col gap-2">
        <Button
          onClick={() => {
            setActiveTab("sell");
            handleSell();
          }}
          className={cn(
            "w-full text-background font-bold h-12 rounded text-base transition-all active:scale-[0.98]",
            "bg-secondary hover:bg-secondary/90"
          )}
        >
          Sell {selectedCoin.symbol}
        </Button>

        <div className="flex flex-col gap-1.5 text-[10px]">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Max Return</span>
            {isLoading || livePrice === 0 ? (
              <div className="h-4 w-16 bg-muted animate-pulse rounded" />
            ) : (
              <span className="font-bold text-foreground">
                {(Number.parseFloat(amount || "0") * livePrice).toFixed(2)} USDT
              </span>
            )}
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Exit Price</span>
            {isLoading || livePrice === 0 ? (
              <div className="h-4 w-16 bg-muted animate-pulse rounded" />
            ) : (
              <span className="font-bold text-foreground">
                {livePrice.toFixed(2)} USDT
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-between text-[11px] mt-1">
        <span className="text-muted-foreground">Avbl</span>
        <span className="font-bold">
          {availableBalance.toFixed(2)} <span className="text-muted-foreground font-medium">USDT</span>
        </span>
      </div>
    </div>
  );
}
