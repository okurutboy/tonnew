"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useCryptoPrices } from "@/hooks/use-crypto-prices";
import { Header, COINS } from "@/components/trading/header";
import { OrderBook } from "@/components/trading/order-book";
import { TradeForm } from "@/components/trading/trade-form";
import { OrderHistory } from "@/components/trading/order-history";
import { useCoinStore } from "@/lib/store";
import { useParams } from "next/navigation";

export default function CryptoTradingApp() {
  const params = useParams();
  const coinId = params.id as string;
  const selectedCoin = useCoinStore((state) => state.selectedCoin);
  const setSelectedCoin = useCoinStore((state) => state.setSelectedCoin);
  const { price: livePrice, change: liveChange } = useCryptoPrices(
    selectedCoin.symbol
  );
  const [orderBookPrice, setOrderBookPrice] = useState<number | null>(null);

  useEffect(() => {
    // Find the coin from URL parameter
    if (coinId) {
      const coin = COINS.find(
        (c) => c.symbol.toLowerCase() === coinId.toLowerCase()
      );
      if (coin) {
        setSelectedCoin(coin);
      }
    }
  }, [coinId, setSelectedCoin]);

  return (
    <main className="flex min-h-screen flex-col bg-background text-[13px] font-medium max-w-md mx-auto border-x border-border/50">
      <Header selectedCoin={selectedCoin} liveChange={liveChange} />

      <div className="flex flex-1 p-3 gap-3 overflow-hidden flex-col">
        <div className="flex gap-3">
          {/* Left Side: Trade Entry */}
          <TradeForm
            selectedCoin={selectedCoin}
            livePrice={livePrice}
            liveChange={liveChange}
            onPriceClick={setOrderBookPrice}
            selectedPrice={orderBookPrice}
          />

          {/* Right Side: Order Book */}
          <OrderBook
            selectedCoin={selectedCoin}
            livePrice={livePrice}
            liveChange={liveChange}
            onPriceClick={setOrderBookPrice}
          />
        </div>

        {/* Open Orders and History Section */}
        <OrderHistory />
      </div>
    </main>
  );
}
