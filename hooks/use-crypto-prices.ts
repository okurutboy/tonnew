"use client";

import { useState, useEffect } from "react";

const INITIAL_PRICES: { [key: string]: { price: number; change: number } } = {
  BTC: { price: 107266.52, change: -2.0 },
  ETH: { price: 3842.15, change: 1.25 },
  SOL: { price: 184.42, change: 4.12 },
};

export function useCryptoPrices(symbol: string) {
  const initialData = INITIAL_PRICES[symbol] || INITIAL_PRICES.BTC;
  const [price, setPrice] = useState(initialData.price);
  const [change, setChange] = useState(initialData.change);

  useEffect(() => {
    // Set initial price based on symbol
    setPrice(initialData.price);
    setChange(initialData.change);

    // Simulate price updates
    const interval = setInterval(() => {
      setPrice(
        (prev) => prev + (Math.random() - 0.5) * (initialData.price * 0.001)
      );
      setChange((prev) => prev + (Math.random() - 0.5) * 0.05);
    }, 1000);

    return () => clearInterval(interval);
  }, [symbol, initialData]);

  return { price, change };
}
