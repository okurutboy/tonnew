"use client";

import { useEffect, useRef, useState } from "react";
import { useBinanceWebSocket } from "@/hooks/use-binance-websocket";
import { cn } from "@/lib/utils";

interface MiniChartProps {
  symbol: string;
  height?: number;
  className?: string;
}

export function MiniChart({ symbol, height = 60, className }: MiniChartProps) {
  const { price, changePercent } = useBinanceWebSocket(symbol);
  const [priceHistory, setPriceHistory] = useState<number[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maxPoints = 50;

  useEffect(() => {
    if (price > 0) {
      setPriceHistory((prev) => {
        const newHistory = [...prev, price];
        return newHistory.slice(-maxPoints);
      });
    }
  }, [price]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || priceHistory.length < 2) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const h = canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, width, h);

    // Calculate min and max for scaling
    const prices = priceHistory;
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice || 1;

    // Draw grid lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = (h / 4) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Draw price line
    const isPositive = changePercent >= 0;
    ctx.strokeStyle = isPositive
      ? "oklch(0.75 0.15 150)" // Primary green
      : "oklch(0.65 0.18 30)"; // Secondary red/orange
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.beginPath();
    prices.forEach((price, index) => {
      const x = (width / (prices.length - 1)) * index;
      const y = h - ((price - minPrice) / priceRange) * h;
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();

    // Draw gradient fill
    if (prices.length > 1) {
      const gradient = ctx.createLinearGradient(0, 0, 0, h);
      gradient.addColorStop(
        0,
        isPositive
          ? "rgba(117, 230, 150, 0.2)"
          : "rgba(230, 117, 100, 0.2)"
      );
      gradient.addColorStop(1, "transparent");

      ctx.fillStyle = gradient;
      ctx.beginPath();
      prices.forEach((price, index) => {
        const x = (width / (prices.length - 1)) * index;
        const y = h - ((price - minPrice) / priceRange) * h;
        
        if (index === 0) {
          ctx.moveTo(x, h);
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.lineTo(width, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
    }
  }, [priceHistory, changePercent]);

  return (
    <div className={cn("relative", className)}>
      <canvas
        ref={canvasRef}
        width={200}
        height={height}
        className="w-full"
      />
    </div>
  );
}

