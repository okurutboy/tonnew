"use client";

import { useState, useEffect, useRef } from "react";

interface BinanceTickerData {
  symbol: string;
  price: string;
  priceChange: string;
  priceChangePercent: string;
  volume: string;
  highPrice: string;
  lowPrice: string;
}

interface UseBinanceWebSocketReturn {
  price: number;
  change: number;
  changePercent: number;
  volume: string;
  high: string;
  low: string;
  isLoading: boolean;
  error: string | null;
}

// Map symbol to Binance format (e.g., BTC -> BTCUSDT)
function getBinanceSymbol(symbol: string): string {
  return `${symbol}USDT`.toLowerCase();
}

export function useBinanceWebSocket(symbol: string): UseBinanceWebSocketReturn {
  const [data, setData] = useState<UseBinanceWebSocketReturn>({
    price: 0,
    change: 0,
    changePercent: 0,
    volume: "0",
    high: "0",
    low: "0",
    isLoading: true,
    error: null,
  });

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const binanceSymbol = getBinanceSymbol(symbol);
    let reconnectAttempts = 0;
    const maxReconnectAttempts = 5;

    const connectWebSocket = () => {
      try {
        // Binance WebSocket stream for ticker (24hr ticker statistics)
        const stream = `${binanceSymbol}@ticker`;
        const wsUrl = `wss://stream.binance.com:9443/ws/${stream}`;

        const ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          console.log(`Connected to Binance WebSocket for ${symbol}`);
          reconnectAttempts = 0;
          setData((prev) => ({ ...prev, isLoading: false, error: null }));
        };

        ws.onmessage = (event) => {
          try {
            const tickerData: any = JSON.parse(event.data);
            
            // Binance ticker format: c = last price, P = price change percent, p = price change
            const price = parseFloat(tickerData.c || tickerData.lastPrice || "0");
            const changePercent = parseFloat(tickerData.P || tickerData.priceChangePercent || "0");
            const change = parseFloat(tickerData.p || tickerData.priceChange || "0");

            setData({
              price,
              change,
              changePercent,
              volume: parseFloat(tickerData.v || tickerData.volume || "0").toLocaleString(undefined, {
                maximumFractionDigits: 2,
              }),
              high: parseFloat(tickerData.h || tickerData.highPrice || "0").toLocaleString(undefined, {
                maximumFractionDigits: 2,
              }),
              low: parseFloat(tickerData.l || tickerData.lowPrice || "0").toLocaleString(undefined, {
                maximumFractionDigits: 2,
              }),
              isLoading: false,
              error: null,
            });
          } catch (error) {
            console.error("Error parsing WebSocket data:", error);
            setData((prev) => ({
              ...prev,
              error: "Failed to parse data",
            }));
          }
        };

        ws.onerror = (error) => {
          console.error(`WebSocket error for ${symbol}:`, error);
          setData((prev) => ({
            ...prev,
            error: "Connection error",
            isLoading: false,
          }));
        };

        ws.onclose = () => {
          console.log(`WebSocket closed for ${symbol}`);
          
          // Attempt to reconnect
          if (reconnectAttempts < maxReconnectAttempts) {
            reconnectAttempts++;
            reconnectTimeoutRef.current = setTimeout(() => {
              connectWebSocket();
            }, 1000 * reconnectAttempts); // Exponential backoff
          } else {
            setData((prev) => ({
              ...prev,
              error: "Connection lost. Please refresh.",
              isLoading: false,
            }));
          }
        };

        wsRef.current = ws;
      } catch (error) {
        console.error(`Failed to create WebSocket for ${symbol}:`, error);
        setData((prev) => ({
          ...prev,
          error: "Failed to connect",
          isLoading: false,
        }));
      }
    };

    connectWebSocket();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [symbol]);

  return data;
}

