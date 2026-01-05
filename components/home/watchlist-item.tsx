import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";
import { Sparkline } from "./sparkline";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface WatchlistItemProps {
  symbol: string;
  name: string;
  price: string;
  change: string;
  trend: "up" | "down";
  logo?: React.ReactNode;
  href?: string;
  onClick?: () => void;
}

export function WatchlistItem({
  symbol,
  name,
  price,
  change,
  trend,
  logo,
  href,
  onClick,
}: WatchlistItemProps) {
  const isPositive = trend === "up";
  const trendColor = isPositive ? "text-primary" : "text-secondary";
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;

  const content = (
    <Card className="p-4 bg-muted/40 border-border/50 hover:bg-muted/60 transition-colors cursor-pointer">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {/* Logo */}
          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
            {logo || (
              <span className="text-lg font-bold text-foreground">
                {symbol[0]}
              </span>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-sm">{symbol}</div>
            <div className="text-xs text-muted-foreground truncate">
              {name}
            </div>
          </div>
        </div>

        {/* Sparkline */}
        <div className="flex-shrink-0 mx-3">
          <Sparkline trend={trend} />
        </div>

        {/* Price and Performance */}
        <div className="text-right flex-shrink-0">
          <div className="text-sm font-bold">{price}</div>
          <div className="flex items-center justify-end gap-1 mt-1">
            <TrendIcon className={cn("h-3 w-3", trendColor)} />
            <span className={cn("text-xs font-medium", trendColor)}>
              {change}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return <div onClick={onClick}>{content}</div>;
}

