"use client";

import { useState, useEffect, useRef } from "react";

interface OrderBookEntry {
  price: number;
  quantity: number;
}

interface UseBinanceOrderBookReturn {
  bids: OrderBookEntry[];
  asks: OrderBookEntry[];
  isLoading: boolean;
  error: string | null;
}

// Map symbol to Binance format
function getBinanceSymbol(symbol: string): string {
  return `${symbol}USDT`.toLowerCase();
}

export function useBinanceOrderBook(symbol: string): UseBinanceOrderBookReturn {
  const [bids, setBids] = useState<OrderBookEntry[]>([]);
  const [asks, setAsks] = useState<OrderBookEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currentSymbolRef = useRef<string>("");

  useEffect(() => {
    if (!symbol) {
      setBids([]);
      setAsks([]);
      setIsLoading(false);
      return;
    }

    // If symbol changed, clear old data and reset state
    if (currentSymbolRef.current !== symbol) {
      setBids([]);
      setAsks([]);
      setIsLoading(true);
      setError(null);
      
      // Close old connection if exists
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      
      // Clear any pending reconnection
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      
      currentSymbolRef.current = symbol;
    }

    let reconnectAttempts = 0;
    const maxReconnectAttempts = 5;
    let isMounted = true;

    const connectWebSocket = () => {
      if (!isMounted || currentSymbolRef.current !== symbol) return;
      
      try {
        const binanceSymbol = getBinanceSymbol(symbol);
        // Binance depth stream - 20 levels, 100ms updates
        const wsUrl = `wss://stream.binance.com:9443/ws/${binanceSymbol}@depth20@100ms`;

        const ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          if (!isMounted || currentSymbolRef.current !== symbol) {
            ws.close();
            return;
          }
          reconnectAttempts = 0;
          setIsLoading(false);
          setError(null);
        };

        ws.onmessage = (event) => {
          if (!isMounted || currentSymbolRef.current !== symbol) {
            ws.close();
            return;
          }
          
          try {
            const data = JSON.parse(event.data);

            // Binance depth stream format
            if (data.bids && data.asks) {
              // Parse bids (buy orders) - sorted descending by price
              const parsedBids: OrderBookEntry[] = data.bids
                .map(([price, quantity]: [string, string]) => ({
                  price: parseFloat(price),
                  quantity: parseFloat(quantity),
                }))
                .sort((a: OrderBookEntry, b: OrderBookEntry) => b.price - a.price)
                .slice(0, 9); // Take top 9 bids

              // Parse asks (sell orders) - sorted descending by price (highest to lowest)
              const parsedAsks: OrderBookEntry[] = data.asks
                .map(([price, quantity]: [string, string]) => ({
                  price: parseFloat(price),
                  quantity: parseFloat(quantity),
                }))
                .sort((a: OrderBookEntry, b: OrderBookEntry) => b.price - a.price)
                .slice(0, 9); // Take top 9 asks

              setBids(parsedBids);
              setAsks(parsedAsks);
            }
          } catch (error) {
            // Silently handle parsing errors
            if (isMounted && currentSymbolRef.current === symbol) {
              setError("Failed to parse data");
            }
          }
        };

        ws.onerror = () => {
          // Silently handle errors - will reconnect automatically
          if (isMounted && currentSymbolRef.current === symbol) {
            setError("Connection error");
            setIsLoading(false);
          }
        };

        ws.onclose = () => {
          // Silently reconnect only if still mounted and symbol hasn't changed
          if (!isMounted || currentSymbolRef.current !== symbol) return;
          
          if (reconnectAttempts < maxReconnectAttempts) {
            reconnectAttempts++;
            reconnectTimeoutRef.current = setTimeout(() => {
              if (isMounted && currentSymbolRef.current === symbol) {
                connectWebSocket();
              }
            }, 1000 * reconnectAttempts);
          } else {
            if (isMounted && currentSymbolRef.current === symbol) {
              setError("Connection lost. Please refresh.");
              setIsLoading(false);
            }
          }
        };

        wsRef.current = ws;
      } catch (error) {
        // Silently handle connection errors
        if (isMounted && currentSymbolRef.current === symbol) {
          setError("Failed to connect");
          setIsLoading(false);
        }
      }
    };

    connectWebSocket();

    return () => {
      isMounted = false;
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [symbol]);

  return { bids, asks, isLoading, error };
}

