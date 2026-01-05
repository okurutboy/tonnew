"use client";

import { useState, useEffect, useRef } from "react";

interface CoinData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: string;
  high: string;
  low: string;
}

interface UseMultipleBinanceWebSocketsReturn {
  data: Record<string, CoinData>;
  isLoading: boolean;
  error: string | null;
}

// Map symbol to Binance format
function getBinanceSymbol(symbol: string): string {
  return `${symbol}USDT`.toLowerCase();
}

export function useMultipleBinanceWebSockets(
  symbols: string[]
): UseMultipleBinanceWebSocketsReturn {
  const [data, setData] = useState<Record<string, CoinData>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (symbols.length === 0) return;

    let reconnectAttempts = 0;
    const maxReconnectAttempts = 5;

    const connectWebSocket = () => {
      try {
        // Create stream names for all symbols
        const streams = symbols
          .map((symbol) => `${getBinanceSymbol(symbol)}@ticker`)
          .join("/");

        // Binance WebSocket for multiple streams
        const wsUrl = `wss://stream.binance.com:9443/stream?streams=${streams}`;

        const ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          reconnectAttempts = 0;
          setIsLoading(false);
          setError(null);
        };

        ws.onmessage = (event) => {
          try {
            const response = JSON.parse(event.data);
            
            if (response.stream && response.data) {
              const streamData = response.data;
              // Extract symbol from stream name (e.g., "btcusdt@ticker" -> "BTC")
              const streamName = response.stream;
              const symbolMatch = streamName.match(/^([a-z]+)usdt@ticker$/i);
              const symbol = symbolMatch ? symbolMatch[1].toUpperCase() : streamData.s?.replace("USDT", "").toUpperCase() || "UNKNOWN";

              const price = parseFloat(streamData.c || streamData.lastPrice || "0"); // Last price
              const changePercent = parseFloat(streamData.P || streamData.priceChangePercent || "0"); // Price change percent
              const change = parseFloat(streamData.p || streamData.priceChange || "0"); // Price change
              const volume = parseFloat(streamData.v || streamData.volume || "0").toLocaleString(undefined, {
                maximumFractionDigits: 2,
              });
              const high = parseFloat(streamData.h || streamData.highPrice || "0").toLocaleString(undefined, {
                maximumFractionDigits: 2,
              });
              const low = parseFloat(streamData.l || streamData.lowPrice || "0").toLocaleString(undefined, {
                maximumFractionDigits: 2,
              });

              setData((prev) => ({
                ...prev,
                [symbol]: {
                  symbol,
                  price,
                  change,
                  changePercent,
                  volume,
                  high,
                  low,
                },
              }));
            }
          } catch (error) {
            // Silently handle parsing errors
            setError("Failed to parse data");
          }
        };

        ws.onerror = () => {
          // Silently handle errors - will reconnect automatically
          setError("Connection error");
          setIsLoading(false);
        };

        ws.onclose = () => {
          // Silently reconnect
          if (reconnectAttempts < maxReconnectAttempts) {
            reconnectAttempts++;
            reconnectTimeoutRef.current = setTimeout(() => {
              connectWebSocket();
            }, 1000 * reconnectAttempts);
          } else {
            setError("Connection lost. Please refresh.");
            setIsLoading(false);
          }
        };

        wsRef.current = ws;
      } catch (error) {
        // Silently handle connection errors
        setError("Failed to connect");
        setIsLoading(false);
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
  }, [symbols.join(",")]);

  return { data, isLoading, error };
}

