import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface PortfolioCardProps {
  symbol: string;
  name: string;
  price: string;
  change: string;
  trend: "up" | "down";
  logo?: React.ReactNode;
  onClick?: () => void;
}

export function PortfolioCard({
  symbol,
  name,
  price,
  change,
  trend,
  logo,
  onClick,
}: PortfolioCardProps) {
  const isPositive = trend === "up";
  const trendColor = isPositive ? "text-primary" : "text-secondary";
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;

  return (
    <Card
      className={cn(
        "p-4 border-border/50 hover:border-primary/30 transition-all cursor-pointer w-[65vw] max-w-[280px] h-[160px] flex-shrink-0 relative overflow-hidden flex flex-col",
        isPositive 
          ? "bg-gradient-to-br from-primary/10 via-primary/5 to-muted/40" 
          : "bg-gradient-to-br from-secondary/10 via-secondary/5 to-muted/40"
      )}
      onClick={onClick}
    >
      {/* Background Visual Effects */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Gradient orb effect */}
        <div className={cn(
          "absolute top-0 right-0 w-32 h-32 rounded-full blur-2xl opacity-30",
          isPositive ? "bg-primary/20" : "bg-secondary/20"
        )} />
        <div className={cn(
          "absolute bottom-0 left-0 w-24 h-24 rounded-full blur-xl opacity-20",
          isPositive ? "bg-primary/15" : "bg-secondary/15"
        )} />
        
        {/* Subtle grid pattern */}
        <div 
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `
              linear-gradient(to right, currentColor 1px, transparent 1px),
              linear-gradient(to bottom, currentColor 1px, transparent 1px)
            `,
            backgroundSize: '20px 20px'
          }}
        />
      </div>
      
      <div className="relative z-10 flex flex-col h-full">
        {/* Top Section: Logo and Symbol */}
        <div className="flex items-start justify-between mb-4">
          {logo || (
            <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
              <span className="text-2xl font-bold text-foreground">
                {symbol[0]}
              </span>
            </div>
          )}
          <div className="text-right">
            <div className="font-semibold text-sm">{symbol}</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">
              {name}
            </div>
          </div>
        </div>

        {/* Bottom Section: Price and Change */}
        <div className="mt-auto space-y-2">
          <div className="text-base font-bold leading-tight">{price}</div>
          {/* Performance */}
          <div className="flex items-center gap-1.5">
            <TrendIcon className={cn("h-4 w-4", trendColor)} />
            <span className={cn("text-xs font-medium", trendColor)}>
              {change}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}

