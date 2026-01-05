import { cn } from "@/lib/utils";
import { useCoinStore, type Coin } from "@/lib/store";
import { TrendingUp, TrendingDown } from "lucide-react";

interface OrderBookProps {
  selectedCoin: Coin;
  livePrice: number;
  liveChange: number;
  onPriceClick?: (price: number) => void;
}

// Seeded random number generator for consistent hydration
function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export function OrderBook({
  selectedCoin,
  livePrice,
  liveChange,
  onPriceClick,
}: OrderBookProps) {
  // Generate realistic order book data based on selected coin with seeded randomness
  const generateOrders = (basePrice: number, direction: "asks" | "bids") => {
    const orders = [];
    const spread = basePrice * 0.001; // 0.1% spread
    
    // Use coin symbol + direction as seed for consistent generation
    const seedBase = selectedCoin.symbol.charCodeAt(0) + (direction === "asks" ? 100 : 200);

    for (let i = 0; i < 9; i++) {
      const price =
        direction === "asks"
          ? basePrice + spread * (i + 1)
          : basePrice - spread * (i + 1);

      // Use seeded random for deterministic order amounts
      const randomAmount = seededRandom(seedBase + i);
      const amount = randomAmount * 2 + 0.5; // 0.5 to 2.5 coins
      orders.push({ price, amount });
    }
    return orders;
  };

  const asks = generateOrders(livePrice, "asks");
  const bids = generateOrders(livePrice, "bids").reverse();
  const maxAmount = Math.max(
    ...asks.map((o) => o.amount),
    ...bids.map((o) => o.amount)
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
        {/* Asks Section */}
        <div className="flex-1 overflow-y-auto scrollbar-hide flex flex-col-reverse">
          <div className="flex flex-col text-secondary/80">
            {asks.map((order, i) => {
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
                      {order.price.toFixed(2)}
                    </span>
                    <span className="text-xs font-mono">
                      {order.amount.toFixed(3)}
                    </span>
                  </div>
                </div>
              );
            })}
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
            {bids.map((order, i) => {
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
                      {order.price.toFixed(2)}
                    </span>
                    <span className="text-xs font-mono">
                      {order.amount.toFixed(3)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-border/30 bg-muted/20 px-3 py-1.5 flex justify-between text-[8px] text-muted-foreground">
        <span>Spread: {(asks[0]?.price - bids[0]?.price || 0).toFixed(2)}</span>
        <span>Depth: {asks.length + bids.length}</span>
      </div>
    </div>
  );
}
