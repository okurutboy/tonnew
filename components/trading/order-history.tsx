"use client";

import { ChevronDown, History, TrendingUp, TrendingDown, X, Target, Shield } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useOrdersStore } from "@/lib/orders-store";
import { TpSlSheet } from "@/components/trading/tp-sl-sheet";

interface OrderHistoryProps {
  livePrice?: number;
}

export function OrderHistory({ livePrice = 0 }: OrderHistoryProps) {
  const orders = useOrdersStore((state) => state.orders);
  const cancelOrder = useOrdersStore((state) => state.cancelOrder);

  // Filter orders in component instead of calling functions in selector
  const openOrders = orders.filter((order) => order.status === "open");
  const positions = orders
    .filter((order) => order.status === "filled" && !order.parentPositionId) // Only show active positions (not TP/SL orders)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  const historyOrders = orders
    .filter((order) => order.status === "filled" || order.status === "cancelled")
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // Calculate unrealized PnL for open orders
  const calculateUnrealizedPnL = (order: any) => {
    if (!livePrice || livePrice === 0) return null;
    const priceDiff = livePrice - order.price;
    const pnl = order.type === "buy"
      ? priceDiff * order.amount * order.leverage
      : -priceDiff * order.amount * order.leverage;
    const pnlPercent = (pnl / order.margin) * 100;
    return { pnl, pnlPercent };
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString("en-US", {
      day: "2-digit",
      month: "short",
      year: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const getCoinIcon = (symbol: string) => {
    return symbol[0] || "?";
  };

  return (
    <div className="mt-2 mb-2 bg-muted/5 rounded-lg border border-border/50 flex-1 overflow-hidden flex flex-col">
      <Tabs defaultValue="positions" className="w-full h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-border/30 bg-muted/20">
          <TabsList className="bg-transparent h-auto p-0 gap-4">
            <TabsTrigger
              value="positions"
              className="bg-transparent border-none text-xs p-0 data-[state=active]:text-primary text-muted-foreground shadow-none rounded-none font-bold data-[state=active]:underline underline-offset-2"
            >
              Positions ({positions.length})
            </TabsTrigger>
            <TabsTrigger
              value="open"
              className="bg-transparent border-none text-xs p-0 data-[state=active]:text-primary text-muted-foreground shadow-none rounded-none font-bold data-[state=active]:underline underline-offset-2"
            >
              Open Orders ({openOrders.length})
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="bg-transparent border-none text-xs p-0 data-[state=active]:text-primary text-muted-foreground shadow-none rounded-none font-bold data-[state=active]:underline underline-offset-2"
            >
              History
            </TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-accent text-[10px] cursor-pointer hover:text-accent/80 transition-colors">
              <span>All</span>
              <ChevronDown className="h-2.5 w-2.5" />
            </div>
            <History className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
        </div>

        {/* Positions Tab - Executed/Filled Orders */}
        <TabsContent value="positions" className="p-2 m-0 flex-1 overflow-y-auto space-y-1.5">
          {positions.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-8">
              <div className="h-12 w-12 rounded-full bg-muted/40 flex items-center justify-center mb-3">
                <TrendingUp className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-xs font-medium text-muted-foreground mb-1">No Open Positions</p>
              <p className="text-[10px] text-muted-foreground/80">Your executed positions will appear here</p>
            </div>
          ) : (
            positions.map((order) => {
              const priceDiff = livePrice > 0 ? livePrice - (order.avgPrice || order.price) : 0;
              const pnl = livePrice > 0 ? (order.type === "buy"
                ? priceDiff * (order.filledAmount || order.amount) * order.leverage
                : -priceDiff * (order.filledAmount || order.amount) * order.leverage) : (order.pnl || 0);
              const pnlPercent = livePrice > 0 && order.margin > 0 ? (pnl / order.margin) * 100 : (order.pnl ? (order.pnl / order.margin) * 100 : 0);
              const isProfit = pnl >= 0;

              return (
                <div
                  key={order.id}
                  className={cn(
                    "relative overflow-hidden rounded-lg border transition-all",
                    order.type === "buy"
                      ? "bg-gradient-to-br from-primary/5 via-primary/2 to-transparent border-primary/20 hover:border-primary/40"
                      : "bg-gradient-to-br from-secondary/5 via-secondary/2 to-transparent border-secondary/20 hover:border-secondary/40"
                  )}
                >
                  {/* Background accent line */}
                  <div className={cn(
                    "absolute left-0 top-0 bottom-0 w-1",
                    order.type === "buy" ? "bg-primary" : "bg-secondary"
                  )} />

                  <div className="pl-3 pr-2 py-2">
                    {/* Header */}
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "h-6 w-6 rounded-lg flex items-center justify-center font-bold text-xs",
                          order.type === "buy"
                            ? "bg-primary/20 text-primary"
                            : "bg-secondary/20 text-secondary"
                        )}>
                          {getCoinIcon(order.symbol)}
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-sm">{order.symbol}/USDT</span>
                            <span className={cn(
                              "text-[9px] px-1.5 py-0.5 rounded uppercase font-bold",
                              order.type === "buy"
                                ? "bg-primary/20 text-primary"
                                : "bg-secondary/20 text-secondary"
                            )}>
                              {order.type === "buy" ? "Long" : "Short"}
                            </span>
                            <span className="text-[9px] bg-accent/20 text-accent px-1.5 py-0.5 rounded uppercase font-bold">
                              {order.leverage}x
                            </span>
                          </div>
                          <span className="text-[9px] text-muted-foreground">
                            {formatDate(order.timestamp)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Stats Row */}
                    <div className="grid grid-cols-4 gap-2 mb-2">
                      <div className="flex flex-col">
                        <span className="text-[8px] text-muted-foreground uppercase mb-0.5">Size</span>
                        <span className="font-bold tabular-nums text-xs">
                          {order.filledAmount && order.filledAmount < 0.001
                            ? order.filledAmount.toFixed(6)
                            : (order.filledAmount || order.amount).toFixed(4)
                          }
                        </span>
                        <span className="text-[9px] text-muted-foreground">{order.symbol}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[8px] text-muted-foreground uppercase mb-0.5">Entry</span>
                        <span className="font-bold tabular-nums text-xs">
                          {(order.avgPrice || order.price) < 1
                            ? (order.avgPrice || order.price).toFixed(4)
                            : (order.avgPrice || order.price).toLocaleString(undefined, { maximumFractionDigits: 2 })
                          }
                        </span>
                        <span className="text-[9px] text-muted-foreground">USDT</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[8px] text-muted-foreground uppercase mb-0.5">Margin</span>
                        <span className="font-bold tabular-nums text-xs">
                          {order.margin.toFixed(2)}
                        </span>
                        <span className="text-[9px] text-muted-foreground">USDT</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[8px] text-muted-foreground uppercase mb-0.5">Leverage</span>
                        <span className="font-bold tabular-nums text-xs text-accent">
                          {order.leverage}x
                        </span>
                      </div>
                    </div>

                    {/* PnL and Actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-border/20">
                      <div className="flex flex-col">
                        <span className="text-[8px] text-muted-foreground uppercase mb-0.5">Unrealized PnL</span>
                        <div className="flex items-baseline gap-1.5">
                          <span className={cn(
                            "font-bold tabular-nums text-sm",
                            isProfit ? "text-primary" : "text-secondary"
                          )}>
                            {isProfit ? "+" : ""}${pnl.toFixed(2)}
                          </span>
                          <span className={cn(
                            "text-xs font-medium",
                            isProfit ? "text-primary" : "text-secondary"
                          )}>
                            ({isProfit ? "+" : ""}{pnlPercent.toFixed(2)}%)
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <TpSlSheet
                          order={order}
                          livePrice={livePrice}
                          trigger={
                            <button
                              className={cn(
                                "px-2.5 py-1.5 rounded-md text-[10px] font-semibold uppercase transition-all",
                                "border-accent/30 hover:border-accent/50 text-accent",
                                "bg-accent/8 hover:bg-accent/12 backdrop-blur-sm"
                              )}
                            >
                              <div className="flex items-center gap-1">
                                <Target className="h-3 w-3" />
                                <Shield className="h-3 w-3" />
                                <span className="tracking-wide">TP/SL</span>
                              </div>
                            </button>
                          }
                        />

                        <button
                          onClick={() => cancelOrder(order.id, livePrice)}
                          className={cn(
                            "px-2.5 py-1.5 rounded-md text-[10px] font-semibold uppercase transition-all",
                            "border-secondary/30 hover:border-secondary/50 text-secondary",
                            "bg-secondary/8 hover:bg-secondary/12 backdrop-blur-sm"
                          )}
                        >
                          <div className="flex items-center gap-1">
                            <X className="h-3 w-3" />
                            <span className="tracking-wide">Close</span>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </TabsContent>

        {/* Open Orders Tab - Orders Waiting for Price to be Reached */}
        <TabsContent value="open" className="p-2 m-0 flex-1 overflow-y-auto space-y-1.5">
          {openOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-8">
              <div className="h-12 w-12 rounded-full bg-muted/40 flex items-center justify-center mb-3">
                <History className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-xs font-medium text-muted-foreground mb-1">No Open Orders</p>
              <p className="text-[10px] text-muted-foreground/80">Orders waiting for price to be reached will appear here</p>
            </div>
          ) : (
            openOrders.map((order) => {
              const priceDiff = livePrice > 0 ? livePrice - order.price : 0;
              const pnl = livePrice > 0 ? (order.type === "buy"
                ? priceDiff * order.amount * order.leverage
                : -priceDiff * order.amount * order.leverage) : 0;
              const pnlPercent = livePrice > 0 ? (pnl / order.margin) * 100 : 0;
              const isProfit = pnl >= 0;

              return (
                <div
                  key={order.id}
                  className={cn(
                    "relative overflow-hidden rounded-lg border transition-all backdrop-blur-sm",
                    order.type === "buy"
                      ? "bg-gradient-to-br from-primary/8 via-primary/3 to-card/50 border-primary/25 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5"
                      : "bg-gradient-to-br from-secondary/8 via-secondary/3 to-card/50 border-secondary/25 hover:border-secondary/50 hover:shadow-lg hover:shadow-secondary/5"
                  )}
                >
                  {/* Background accent line */}
                  <div className={cn(
                    "absolute left-0 top-0 bottom-0 w-0.5",
                    order.type === "buy" ? "bg-primary" : "bg-secondary"
                  )} />

                  <div className="pl-3.5 pr-2.5 py-2.5">
                    {/* Header */}
                    <div className="flex justify-between items-start mb-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className={cn(
                          "h-7 w-7 rounded-md flex items-center justify-center font-bold text-xs shadow-sm",
                          order.type === "buy"
                            ? "bg-primary/15 text-primary border border-primary/20"
                            : "bg-secondary/15 text-secondary border border-secondary/20"
                        )}>
                          {getCoinIcon(order.symbol)}
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-sm tracking-tight">{order.symbol}/USDT</span>
                            <span className={cn(
                              "text-[9px] px-1.5 py-0.5 rounded-md uppercase font-semibold tracking-wide",
                              order.type === "buy"
                                ? "bg-primary/15 text-primary border border-primary/20"
                                : "bg-secondary/15 text-secondary border border-secondary/20"
                            )}>
                              {order.type === "buy" ? "Buy" : "Sell"} {order.orderType}
                            </span>
                            <span className="text-[9px] bg-accent/15 text-accent px-1.5 py-0.5 rounded-md uppercase font-semibold border border-accent/20">
                              {order.leverage}x
                            </span>
                          </div>
                          <span className="text-[9px] text-muted-foreground/80 font-medium">
                            {formatDate(order.timestamp)}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => cancelOrder(order.id)}
                        className="h-7 w-7 flex items-center justify-center text-muted-foreground hover:text-secondary hover:bg-secondary/10 rounded-md transition-all"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Stats Row */}
                    <div className="grid grid-cols-4 gap-2 mb-2.5">
                      <div className="flex flex-col bg-muted/30 rounded-md p-1.5 border border-border/20">
                        <span className="text-[8px] text-muted-foreground/70 uppercase mb-1 font-semibold tracking-wide">Amount</span>
                        <span className="font-bold tabular-nums text-xs leading-tight">
                          {order.amount < 0.001
                            ? order.amount.toFixed(6)
                            : order.amount.toFixed(4)
                          }
                        </span>
                        <span className="text-[9px] text-muted-foreground/70 mt-0.5 font-medium">{order.symbol}</span>
                      </div>
                      <div className="flex flex-col bg-muted/30 rounded-md p-1.5 border border-border/20">
                        <span className="text-[8px] text-muted-foreground/70 uppercase mb-1 font-semibold tracking-wide">Limit</span>
                        <span className="font-bold tabular-nums text-xs leading-tight">
                          {order.price < 1
                            ? order.price.toFixed(4)
                            : order.price.toLocaleString(undefined, { maximumFractionDigits: 2 })
                          }
                        </span>
                        <span className="text-[9px] text-muted-foreground/70 mt-0.5 font-medium">USDT</span>
                      </div>
                      <div className="flex flex-col bg-muted/30 rounded-md p-1.5 border border-border/20">
                        <span className="text-[8px] text-muted-foreground/70 uppercase mb-1 font-semibold tracking-wide">Margin</span>
                        <span className="font-bold tabular-nums text-xs leading-tight">
                          {order.margin.toFixed(2)}
                        </span>
                        <span className="text-[9px] text-muted-foreground/70 mt-0.5 font-medium">USDT</span>
                      </div>
                      <div className="flex flex-col bg-muted/30 rounded-md p-1.5 border border-border/20">
                        <span className="text-[8px] text-muted-foreground/70 uppercase mb-1 font-semibold tracking-wide">Total</span>
                        <span className="font-bold tabular-nums text-xs leading-tight">
                          {order.totalValue.toFixed(2)}
                        </span>
                        <span className="text-[9px] text-muted-foreground/70 mt-0.5 font-medium">USDT</span>
                      </div>
                    </div>

                    {/* Price Status & Actions */}
                    <div className="flex items-center justify-between pt-2.5 border-t border-border/30">
                      {livePrice > 0 ? (
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[8px] text-muted-foreground/70 uppercase font-semibold tracking-wide">Current</span>
                            <span className="font-bold tabular-nums text-xs text-foreground">
                              {livePrice < 1
                                ? livePrice.toFixed(4)
                                : livePrice.toLocaleString(undefined, { maximumFractionDigits: 2 })
                              }
                            </span>
                            <span className={cn(
                              "text-[10px] font-bold",
                              order.price > livePrice ? "text-primary" : order.price < livePrice ? "text-secondary" : "text-muted-foreground"
                            )}>
                              {order.price > livePrice ? "↓" : order.price < livePrice ? "↑" : "="}
                            </span>
                          </div>
                          <span className="text-[9px] text-muted-foreground/80 font-medium">
                            {order.type === "buy"
                              ? `Fill when ≤ ${order.price < 1 ? order.price.toFixed(4) : order.price.toFixed(2)}`
                              : `Fill when ≥ ${order.price < 1 ? order.price.toFixed(4) : order.price.toFixed(2)}`
                            }
                          </span>
                        </div>
                      ) : (
                        <div className="flex flex-col">
                          <span className="text-[8px] text-muted-foreground/70 uppercase mb-0.5 font-semibold">Current Price</span>
                          <span className="text-xs text-muted-foreground/70">Loading...</span>
                        </div>
                      )}

                      <div className="flex items-center gap-1.5">
                        <button
                          className={cn(
                            "px-2.5 py-1.5 rounded-md text-[10px] font-semibold uppercase transition-all",
                            "border-accent/30 hover:border-accent/50 text-accent",
                            "bg-accent/8 hover:bg-accent/12 backdrop-blur-sm"
                          )}
                        >
                          <div className="flex items-center gap-1">
                            <Target className="h-3 w-3" />
                            <Shield className="h-3 w-3" />
                            <span className="tracking-wide">TP/SL</span>
                          </div>
                        </button>
                        <button
                          onClick={() => cancelOrder(order.id)}
                          className={cn(
                            "px-2.5 py-1.5 rounded-md text-[10px] font-semibold uppercase transition-all",
                            "border-secondary/30 hover:border-secondary/50 text-secondary",
                            "bg-secondary/8 hover:bg-secondary/12 backdrop-blur-sm"
                          )}
                        >
                          <div className="flex items-center gap-1">
                            <X className="h-3 w-3" />
                            <span className="tracking-wide">Cancel</span>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </TabsContent>


        {/* History Tab */}
        <TabsContent value="history" className="p-2 m-0 flex-1 overflow-y-auto space-y-2">
          {historyOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-8">
              <div className="h-12 w-12 rounded-full bg-muted/40 flex items-center justify-center mb-3">
                <History className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-xs font-medium text-muted-foreground mb-1">No Order History</p>
              <p className="text-[10px] text-muted-foreground/80">Completed and cancelled orders will appear here</p>
            </div>
          ) : (
            historyOrders.map((order) => (
              <div
                key={order.id}
                className="relative overflow-hidden rounded-lg border bg-muted/5 border-border/30 p-2.5"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5">
                      <div className={cn(
                        "h-5 w-5 rounded-full flex items-center justify-center border",
                        order.type === "buy"
                          ? "bg-primary/20 border-primary/30"
                          : "bg-secondary/20 border-secondary/30"
                      )}>
                        {order.type === "buy" ? (
                          <TrendingUp className={cn("h-2.5 w-2.5", "text-primary")} />
                        ) : (
                          <TrendingDown className={cn("h-2.5 w-2.5", "text-secondary")} />
                        )}
                      </div>
                      <span className="font-bold text-xs">{order.symbol}/USDT</span>
                      <span className={cn(
                        "text-[9px] px-1.5 py-0.5 rounded uppercase font-bold border",
                        order.type === "buy"
                          ? "bg-primary/20 text-primary border-primary/30"
                          : "bg-secondary/20 text-secondary border-secondary/30"
                      )}>
                        {order.type === "buy" ? "Buy" : "Sell"}
                      </span>
                      <span className="text-[9px] bg-accent/20 text-accent px-1.5 py-0.5 rounded uppercase font-bold border border-accent/30">
                        {order.leverage}x
                      </span>
                    </div>
                    <span className="text-[9px] text-muted-foreground">
                      {formatDate(order.timestamp)}
                    </span>
                  </div>
                  <div className="flex flex-col items-end gap-0.5">
                    <span className={cn(
                      "text-xs font-bold",
                      order.pnl && order.pnl >= 0 ? "text-primary" : "text-secondary"
                    )}>
                      {order.pnl && order.pnl >= 0 ? "+" : ""}${order.pnl?.toFixed(2) || "0.00"}
                    </span>
                    <span className="text-[9px] text-muted-foreground">Filled</span>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9px] text-muted-foreground uppercase">
                      Filled
                    </span>
                    <span className="font-bold tabular-nums text-xs">
                      {order.filledAmount && order.filledAmount < 0.001
                        ? order.filledAmount.toFixed(6)
                        : order.filledAmount?.toFixed(4) || "0"
                      }{" "}
                      <span className="text-muted-foreground font-normal text-[10px]">{order.symbol}</span>
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9px] text-muted-foreground uppercase">
                      Avg
                    </span>
                    <span className="font-bold tabular-nums text-xs">
                      {order.avgPrice && order.avgPrice < 1
                        ? order.avgPrice.toFixed(4)
                        : order.avgPrice?.toLocaleString(undefined, { maximumFractionDigits: 2 }) || "0"
                      }{" "}
                      <span className="text-muted-foreground font-normal text-[10px]">USDT</span>
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9px] text-muted-foreground uppercase">
                      PnL
                    </span>
                    <span className={cn(
                      "font-bold tabular-nums text-xs",
                      order.pnl && order.pnl >= 0 ? "text-primary" : "text-secondary"
                    )}>
                      {order.pnl && order.pnl >= 0 ? "+" : ""}${order.pnl?.toFixed(2) || "0.00"}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9px] text-muted-foreground uppercase">
                      Fee
                    </span>
                    <span className="font-bold tabular-nums text-xs">
                      {order.fee?.toFixed(4) || "0.0000"}{" "}
                      <span className="text-muted-foreground font-normal text-[10px]">USDT</span>
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
