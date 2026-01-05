import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TrendingUp, Plus, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

interface PortfolioSummaryProps {
  totalValue: string;
  changeAmount: string;
  changePercent: string;
  onDeposit?: () => void;
  onWithdraw?: () => void;
}

export function PortfolioSummary({
  totalValue,
  changeAmount,
  changePercent,
  onDeposit,
  onWithdraw,
}: PortfolioSummaryProps) {
  return (
    <div className="px-4 space-y-4">
      {/* Title */}
      <div className="text-center">
        <h2 className="text-sm font-medium text-muted-foreground">
          Total Portfolio
        </h2>
      </div>

      {/* Balance */}
      <div className="text-center">
        <div className="text-4xl font-bold">{totalValue}</div>
      </div>

      {/* Performance */}
      <div className="flex items-center justify-center gap-2">
        <TrendingUp className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium text-primary">
          {changeAmount} ({changePercent})
        </span>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3 pt-2">
        <Button
          variant="outline"
          className="h-14 bg-card border-border/50 hover:bg-muted/50 transition-colors rounded-xl"
          onClick={onDeposit}
        >
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-foreground/10 flex items-center justify-center">
              <Plus className="h-4 w-4 text-foreground" />
            </div>
            <span className="font-medium">Deposit</span>
          </div>
        </Button>
        <Button
          className="h-14 bg-foreground text-background border-foreground hover:bg-foreground/90 transition-colors rounded-xl"
          onClick={onWithdraw}
        >
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            <span className="font-medium">Withdraw</span>
          </div>
        </Button>
      </div>
    </div>
  );
}

