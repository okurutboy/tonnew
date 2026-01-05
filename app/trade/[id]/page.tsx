"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useMultipleBinanceWebSockets } from "@/hooks/use-multiple-binance-websockets";
import { GlobalHeader } from "@/components/global-header";
import { TradingHeader, COINS } from "@/components/trading/header";
import { OrderBook } from "@/components/trading/order-book";
import { TradeForm } from "@/components/trading/trade-form";
import { OrderHistory } from "@/components/trading/order-history";
import { useCoinStore } from "@/lib/store";
import { useParams } from "next/navigation";
import { useOrdersStore } from "@/lib/orders-store";
import { useBalanceStore } from "@/lib/balance-store";

export default function CryptoTradingApp() {
  const params = useParams();
  const coinId = params.id as string;
  const selectedCoin = useCoinStore((state) => state.selectedCoin);
  const setSelectedCoin = useCoinStore((state) => state.setSelectedCoin);
  
  // Use the same WebSocket hook as homepage - get data for selected coin
  const { data: liveData, isLoading } = useMultipleBinanceWebSockets(
    selectedCoin?.symbol ? [selectedCoin.symbol] : []
  );
  const liveCoinData = selectedCoin?.symbol ? liveData[selectedCoin.symbol] : null;
  
  const livePrice = liveCoinData?.price || 0;
  const liveChange = liveCoinData?.changePercent || 0;
  const liveVolume = liveCoinData?.volume;
  
  const [orderBookPrice, setOrderBookPrice] = useState<number | null>(null);
  const checkAndFillOrders = useOrdersStore((state) => state.checkAndFillOrders);
  
  // Monitor open orders and auto-fill when price reaches limit
  useEffect(() => {
    if (selectedCoin?.symbol && livePrice > 0) {
      checkAndFillOrders(selectedCoin.symbol, livePrice);
    }
  }, [selectedCoin?.symbol, livePrice, checkAndFillOrders]);

  useEffect(() => {
    // Find the coin from URL parameter - prioritize URL over stored coin
    if (coinId) {
      const coin = COINS.find(
        (c) => c.symbol.toLowerCase() === coinId.toLowerCase()
      );
      if (coin) {
        // Always update if URL coin is different from current
        if (coin.symbol !== selectedCoin?.symbol) {
          setSelectedCoin(coin);
        }
      }
    } else if (!selectedCoin || !selectedCoin.symbol) {
      // If no URL param and no stored coin, default to BTC
      const defaultCoin = COINS.find((c) => c.symbol === "BTC");
      if (defaultCoin) {
        setSelectedCoin(defaultCoin);
      }
    }
  }, [coinId, setSelectedCoin, selectedCoin]);

  // Update WebSocket connection when selected coin changes
  // The useMultipleBinanceWebSockets hook will automatically reconnect
  // when the symbols array changes

  return (
    <main className="flex min-h-screen flex-col bg-background text-[13px] font-medium max-w-md mx-auto border-x border-border/50">
      <GlobalHeader />
      
      {/* Trading Header with Coin Selector */}
      <TradingHeader selectedCoin={selectedCoin} livePrice={livePrice} liveChange={liveChange} liveVolume={liveVolume} isLoading={isLoading} />

      <div className="flex flex-1 p-3 gap-3 overflow-hidden flex-col">
        <div className="flex gap-3">
          {/* Left Side: Trade Entry */}
          <TradeForm
            selectedCoin={selectedCoin}
            livePrice={livePrice}
            liveChange={liveChange}
            onPriceClick={setOrderBookPrice}
            selectedPrice={orderBookPrice}
            isLoading={isLoading}
          />

          {/* Right Side: Order Book */}
          {selectedCoin?.symbol && (
            <OrderBook
              key={selectedCoin.symbol}
              selectedCoin={selectedCoin}
              livePrice={livePrice}
              liveChange={liveChange}
              onPriceClick={setOrderBookPrice}
            />
          )}
        </div>

        {/* Open Orders and History Section */}
        <OrderHistory livePrice={livePrice} />
      </div>
    </main>
  );
}
