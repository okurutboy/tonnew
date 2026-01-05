"use client";

import { ChevronDown, History } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export function OrderHistory() {
  return (
    <div className="bg-muted/10 border-t border-border/50 flex-1 overflow-y-auto">
      <Tabs defaultValue="open" className="w-full h-full flex flex-col">
        <div className="flex items-center justify-between p-3 border-b border-border/20">
          <TabsList className="bg-transparent h-auto p-0 gap-6">
            <TabsTrigger
              value="open"
              className="bg-transparent border-none text-sm p-0 data-[state=active]:text-foreground text-muted-foreground shadow-none rounded-none font-bold"
            >
              Open Orders (1)
            </TabsTrigger>
            <TabsTrigger
              value="filled"
              className="bg-transparent border-none text-sm p-0 data-[state=active]:text-foreground text-muted-foreground shadow-none rounded-none font-bold"
            >
              History
            </TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-accent text-xs cursor-pointer hover:underline">
              <span>Show All</span>
              <ChevronDown className="h-3 w-3" />
            </div>
            <History className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>

        <TabsContent value="open" className="p-3 m-0 flex-1 overflow-y-auto">
          <div className="bg-card/40 rounded-lg p-3 border border-border/50 flex flex-col gap-3">
            <div className="flex justify-between items-start">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <div className="h-5 w-5 bg-accent rounded-full flex items-center justify-center text-[10px] text-background font-bold">
                    ₿
                  </div>
                  <span className="font-bold">BTC / USDT</span>
                  <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded uppercase font-bold">
                    Buy Limit
                  </span>
                </div>
                <span className="text-[10px] text-muted-foreground">
                  10 Jun 25 12:18:07
                </span>
              </div>
              <button className="text-secondary font-bold uppercase text-[11px] hover:opacity-80 transition-opacity">
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="flex flex-col">
                <span className="text-[10px] text-muted-foreground uppercase">
                  Amount:
                </span>
                <span className="font-bold tabular-nums text-xs">
                  0.00024{" "}
                  <span className="text-muted-foreground font-normal">BTC</span>
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-muted-foreground uppercase">
                  Price:
                </span>
                <span className="font-bold tabular-nums text-xs">
                  107345.28{" "}
                  <span className="text-muted-foreground font-normal">
                    USDT
                  </span>
                </span>
              </div>
              <div className="flex flex-col text-right">
                <span className="text-[10px] text-muted-foreground uppercase">
                  Total: (~9.0%)
                </span>
                <span className="font-bold tabular-nums text-xs">
                  ≈25.76{" "}
                  <span className="text-muted-foreground font-normal">
                    USDT
                  </span>
                </span>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
