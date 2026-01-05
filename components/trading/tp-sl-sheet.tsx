"use client";

import { useState } from "react";
import { Target, Shield } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useOrdersStore, type Order } from "@/lib/orders-store";

interface TpSlSheetProps {
  order: Order;
  livePrice: number;
  trigger: React.ReactNode;
}

export function TpSlSheet({ order, livePrice, trigger }: TpSlSheetProps) {
  const addOrder = useOrdersStore((state) => state.addOrder);
  const [open, setOpen] = useState(false);
  const [tpPrice, setTpPrice] = useState("");
  const [slPrice, setSlPrice] = useState("");

  const handleConfirm = () => {
    const positionAmount = order.filledAmount || order.amount;
    
    // Create TP order if set
    if (tpPrice && parseFloat(tpPrice) > 0) {
      const tpOrderPrice = parseFloat(tpPrice);
      const tpOrderType = order.type === "buy" ? "sell" : "buy"; // Opposite to close position
      addOrder({
        symbol: order.symbol,
        name: order.name,
        type: tpOrderType,
        orderType: "Limit",
        amount: positionAmount,
        price: tpOrderPrice,
        leverage: order.leverage,
        margin: order.margin,
        totalValue: positionAmount * tpOrderPrice,
        parentPositionId: order.id, // Link to parent position
        tpSlType: "tp", // Mark as TP order
      }, livePrice);
    }
    
    // Create SL order if set
    if (slPrice && parseFloat(slPrice) > 0) {
      const slOrderPrice = parseFloat(slPrice);
      const slOrderType = order.type === "buy" ? "sell" : "buy"; // Opposite to close position
      addOrder({
        symbol: order.symbol,
        name: order.name,
        type: slOrderType,
        orderType: "Limit",
        amount: positionAmount,
        price: slOrderPrice,
        leverage: order.leverage,
        margin: order.margin,
        totalValue: positionAmount * slOrderPrice,
        parentPositionId: order.id, // Link to parent position
        tpSlType: "sl", // Mark as SL order
      }, livePrice);
    }
    
    setOpen(false);
    setTpPrice("");
    setSlPrice("");
  };

  const handleCancel = () => {
    setOpen(false);
    setTpPrice("");
    setSlPrice("");
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent side="bottom" className="h-[70vh] max-h-[600px] w-full max-w-md mx-auto rounded-t-2xl border-t-2">
        <SheetHeader>
          <SheetTitle className="text-lg font-bold">Set Take Profit / Stop Loss</SheetTitle>
          <div className="text-xs text-muted-foreground mt-1">
            {order.symbol}/USDT • {order.type === "buy" ? "Long" : "Short"} • {order.leverage}x
          </div>
        </SheetHeader>
        <div className="mt-6 space-y-4 overflow-y-auto">
          {/* Take Profit */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground uppercase tracking-wide">
              Take Profit Price
            </label>
            <Input
              type="number"
              placeholder={livePrice > 0 ? livePrice.toFixed(2) : "0.00"}
              value={tpPrice}
              onChange={(e) => setTpPrice(e.target.value)}
              className="h-12 text-base font-bold"
            />
            {tpPrice && parseFloat(tpPrice) > 0 && (() => {
              const positionAmount = order.filledAmount || order.amount;
              const entryPrice = order.avgPrice || order.price;
              const tpPriceNum = parseFloat(tpPrice);
              const priceDiff = order.type === "buy" 
                ? tpPriceNum - entryPrice 
                : entryPrice - tpPriceNum;
              const tpPnL = priceDiff * positionAmount * order.leverage;
              const tpPnLPercent = (tpPnL / order.margin) * 100;
              const isTpProfit = tpPnL >= 0;
              
              return (
                <div className={cn(
                  "p-2 rounded-md border",
                  isTpProfit ? "bg-primary/10 border-primary/20" : "bg-secondary/10 border-secondary/20"
                )}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground uppercase">Potential Profit</span>
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "font-bold tabular-nums text-sm",
                        isTpProfit ? "text-primary" : "text-secondary"
                      )}>
                        {isTpProfit ? "+" : ""}${tpPnL.toFixed(2)}
                      </span>
                      <span className={cn(
                        "text-xs font-medium",
                        isTpProfit ? "text-primary" : "text-secondary"
                      )}>
                        ({isTpProfit ? "+" : ""}{tpPnLPercent.toFixed(2)}%)
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}
            <div className="text-[10px] text-muted-foreground">
              {order.type === "buy" 
                ? "Order will close when price reaches or exceeds this level"
                : "Order will close when price drops to or below this level"
              }
            </div>
          </div>

          {/* Stop Loss */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground uppercase tracking-wide">
              Stop Loss Price
            </label>
            <Input
              type="number"
              placeholder={livePrice > 0 ? livePrice.toFixed(2) : "0.00"}
              value={slPrice}
              onChange={(e) => setSlPrice(e.target.value)}
              className="h-12 text-base font-bold"
            />
            {slPrice && parseFloat(slPrice) > 0 && (() => {
              const positionAmount = order.filledAmount || order.amount;
              const entryPrice = order.avgPrice || order.price;
              const slPriceNum = parseFloat(slPrice);
              const priceDiff = order.type === "buy" 
                ? slPriceNum - entryPrice 
                : entryPrice - slPriceNum;
              const slPnL = priceDiff * positionAmount * order.leverage;
              const slPnLPercent = (slPnL / order.margin) * 100;
              const isSlProfit = slPnL >= 0;
              
              return (
                <div className={cn(
                  "p-2 rounded-md border",
                  isSlProfit ? "bg-primary/10 border-primary/20" : "bg-secondary/10 border-secondary/20"
                )}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground uppercase">Potential Loss</span>
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "font-bold tabular-nums text-sm",
                        isSlProfit ? "text-primary" : "text-secondary"
                      )}>
                        {isSlProfit ? "+" : ""}${slPnL.toFixed(2)}
                      </span>
                      <span className={cn(
                        "text-xs font-medium",
                        isSlProfit ? "text-primary" : "text-secondary"
                      )}>
                        ({isSlProfit ? "+" : ""}{slPnLPercent.toFixed(2)}%)
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}
            <div className="text-[10px] text-muted-foreground">
              {order.type === "buy" 
                ? "Order will close when price drops to or below this level"
                : "Order will close when price reaches or exceeds this level"
              }
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4">
            <Button
              onClick={handleConfirm}
              className="flex-1 h-12 font-bold"
              disabled={!tpPrice && !slPrice}
            >
              Confirm
            </Button>
            <Button
              variant="outline"
              onClick={handleCancel}
              className="h-12 font-bold"
            >
              Cancel
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

