import { cn } from "@/lib/utils";
import { useCoinStore, type Coin } from "@/lib/store";
import { TrendingUp, TrendingDown } from "lucide-react";
import { useBinanceOrderBook } from "@/hooks/use-binance-orderbook";

interface OrderBookProps {
  selectedCoin: Coin;
  livePrice: number;
  liveChange: number;
  onPriceClick?: (price: number) => void;
}

export function OrderBook({
  selectedCoin,
  livePrice,
  liveChange,
  onPriceClick,
}: OrderBookProps) {
  // Get real order book data from Binance WebSocket
  const { bids: realBids, asks: realAsks, isLoading } = useBinanceOrderBook(selectedCoin.symbol);

  // Convert real data to display format
  // Bids: sorted descending (highest to lowest) - already sorted in hook
  const bids = realBids.map((bid) => ({ price: bid.price, amount: bid.quantity }));
  // Asks: sorted descending (highest to lowest) - already sorted in hook
  const asks = realAsks.map((ask) => ({ price: ask.price, amount: ask.quantity }));

  const maxAmount = Math.max(
    ...asks.map((o) => o.amount),
    ...bids.map((o) => o.amount),
    0.1 // Minimum to prevent division by zero
  );

  return (
    <div className="flex-1 flex flex-col bg-muted/5 rounded-lg overflow-hidden border border-border/30 max-w-[38%]">
      {/* Header */}
      <div className="bg-gradient-to-r from-muted/40 to-muted/20 border-b border-border/30 px-3 py-2">
        <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
          Order Book
        </h3>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Asks Section - Display highest to lowest (descending) */}
        <div className="flex-1 overflow-y-auto scrollbar-hide flex flex-col">
          <div className="flex flex-col text-secondary/80">
            {isLoading ? (
              <div className="flex flex-col gap-1 p-2">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="flex justify-between items-center py-1 px-3">
                    <div className="h-3 w-16 bg-muted animate-pulse rounded" />
                    <div className="h-3 w-12 bg-muted animate-pulse rounded" />
                  </div>
                ))}
              </div>
            ) : (
              asks.map((order, i) => {
                const percentage = (order.amount / maxAmount) * 100;
                return (
                  <div
                    key={i}
                    className="flex items-center gap-2 py-1 px-3 hover:bg-secondary/5 transition-colors relative group cursor-pointer"
                    onClick={() => onPriceClick?.(order.price)}
                  >
                    <div
                      className="absolute inset-0 bg-secondary/20 z-0"
                      style={{ width: `${percentage}%` }}
                    />
                    <div className="flex-1 flex justify-between items-center relative z-10 min-w-0">
                      <span className="tabular-nums text-xs font-medium hover:text-accent transition-colors">
                        {order.price < 1
                          ? order.price.toFixed(4)
                          : order.price.toFixed(2)
                        }
                      </span>
                      <span className="text-xs font-mono">
                        {order.amount.toFixed(3)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Spread Divider */}
        <div className="border-y border-border/40 bg-muted/30 px-3 py-2">
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-2 text-sm font-bold tabular-nums">
              <span
                className={cn(
                  liveChange >= 0 ? "text-primary" : "text-secondary"
                )}
              >
                {livePrice.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              {liveChange >= 0 ? (
                <TrendingUp className="h-3.5 w-3.5 text-primary" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5 text-secondary" />
              )}
            </div>
            <span className="text-muted-foreground text-[7px] uppercase font-bold">
              Last Price
            </span>
          </div>
        </div>

        {/* Bids Section */}
        <div className="flex-1 overflow-y-auto scrollbar-hide flex flex-col">
          <div className="flex flex-col text-primary/80">
            {isLoading ? (
              <div className="flex flex-col gap-1 p-2">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="flex justify-between items-center py-1 px-3">
                    <div className="h-3 w-16 bg-muted animate-pulse rounded" />
                    <div className="h-3 w-12 bg-muted animate-pulse rounded" />
                  </div>
                ))}
              </div>
            ) : (
              bids.map((order, i) => {
                const percentage = (order.amount / maxAmount) * 100;
                return (
                  <div
                    key={i}
                    className="flex items-center gap-2 py-1 px-3 hover:bg-primary/5 transition-colors relative group cursor-pointer"
                    onClick={() => onPriceClick?.(order.price)}
                  >
                    <div
                      className="absolute inset-0 bg-primary/20 z-0"
                      style={{ width: `${percentage}%` }}
                    />
                    <div className="flex-1 flex justify-between items-center relative z-10 min-w-0">
                      <span className="tabular-nums text-xs font-medium hover:text-accent transition-colors">
                        {order.price < 1
                          ? order.price.toFixed(4)
                          : order.price.toFixed(2)
                        }
                      </span>
                      <span className="text-xs font-mono">
                        {order.amount.toFixed(3)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-border/30 bg-muted/20 px-3 py-1.5 flex justify-between text-[8px] text-muted-foreground">
        <span>Spread: {((asks[asks.length - 1]?.price || asks[0]?.price || 0) - (bids[0]?.price || 0)).toFixed(2)}</span>
        <span>Depth: {asks.length + bids.length}</span>
      </div>
    </div>
  );
}
