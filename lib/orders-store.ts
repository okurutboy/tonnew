"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useBalanceStore } from "./balance-store";

export interface Order {
  id: string;
  symbol: string;
  name: string;
  type: "buy" | "sell";
  orderType: "Limit" | "Market";
  amount: number;
  price: number;
  leverage: number;
  margin: number;
  totalValue: number;
  timestamp: string;
  status: "open" | "filled" | "cancelled";
  filledAmount?: number;
  avgPrice?: number;
  pnl?: number;
  fee?: number;
  parentPositionId?: string; // ID of the position this order is closing (for TP/SL)
  tpSlType?: "tp" | "sl"; // Type of TP/SL order
}

interface OrdersStore {
  orders: Order[];
  addOrder: (order: Omit<Order, "id" | "timestamp" | "status">, currentPrice?: number) => void;
  cancelOrder: (id: string, currentPrice?: number) => void;
  fillOrder: (id: string, filledAmount: number, avgPrice: number, pnl: number, fee: number) => void;
  checkAndFillOrders: (symbol: string, currentPrice: number) => void;
  getOpenOrders: () => Order[];
  getFilledOrders: () => Order[];
}

export const useOrdersStore = create<OrdersStore>()(
  persist(
    (set, get) => ({
      orders: [],
      addOrder: (orderData, currentPrice) => {
        const newOrder: Order = {
          ...orderData,
          id: `order-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          timestamp: new Date().toISOString(),
          status: "open",
        };

        // Deduct margin from balance when order is placed (for futures, we use margin, not full value)
        const balanceStore = useBalanceStore.getState();
        const currentBalance = balanceStore.availableBalance;
        const marginToDeduct = orderData.margin;
        
        // Check if sufficient balance
        if (currentBalance < marginToDeduct) {
          // Insufficient balance - don't create order
          return;
        }
        
        // Deduct margin from available balance
        balanceStore.setAvailableBalance(currentBalance - marginToDeduct);

        // Binance Futures Order Fill Logic:
        // - Market orders: Always fill immediately
        // - Buy Limit orders: Fill if limitPrice >= currentPrice (can buy at current or better price)
        // - Sell Limit orders: Fill if limitPrice <= currentPrice (can sell at current or better price)
        let shouldFill = false;

        if (orderData.orderType === "Market") {
          // Market orders always fill immediately
          shouldFill = true;
        } else if (orderData.orderType === "Limit" && currentPrice) {
          // Limit order fill logic based on order type
          if (orderData.type === "buy") {
            // Buy order: Fill if limit price >= current price (can buy at current or better)
            shouldFill = orderData.price >= currentPrice;
          } else if (orderData.type === "sell") {
            // Sell order: Fill if limit price <= current price (can sell at current or better)
            shouldFill = orderData.price <= currentPrice;
          }
        }

        if (shouldFill && currentPrice) {
          // Fill the order immediately
          const filledAmount = orderData.amount;
          const avgPrice = currentPrice; // Use current market price for execution
          // Calculate fee (0.1% trading fee)
          const fee = (filledAmount * avgPrice) * 0.001;
          // Initial PnL is 0 (no price change yet)
          const pnl = 0;

          newOrder.status = "filled";
          newOrder.filledAmount = filledAmount;
          newOrder.avgPrice = avgPrice;
          newOrder.fee = fee;
          newOrder.pnl = pnl;
        }

        set((state) => ({
          orders: [...state.orders, newOrder],
        }));
      },
      cancelOrder: (id, currentPrice) => {
        const state = get();
        const order = state.orders.find((o) => o.id === id);
        const balanceStore = useBalanceStore.getState();
        const currentBalance = balanceStore.availableBalance;
        
        if (order) {
          if (order.status === "open") {
            // Refund margin if order is cancelled and was open
            balanceStore.setAvailableBalance(currentBalance + order.margin);
          } else if (order.status === "filled") {
            // Closing a filled position - calculate final PnL and update balance
            let finalPnL = order.pnl || 0;
            
            // Calculate current PnL if currentPrice is provided
            if (currentPrice && currentPrice > 0) {
              const entryPrice = order.avgPrice || order.price;
              const priceDiff = order.type === "buy"
                ? currentPrice - entryPrice
                : entryPrice - currentPrice;
              const positionAmount = order.filledAmount || order.amount;
              finalPnL = priceDiff * positionAmount * order.leverage;
            }
            
            const marginRefund = order.margin;
            const profitToAdd = finalPnL > 0 ? finalPnL : 0;
            
            // Refund margin + add profits (if any)
            balanceStore.setAvailableBalance(currentBalance + marginRefund + profitToAdd);
          }
        }
        
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === id ? { ...order, status: "cancelled" } : order
          ),
        }));
      },
      fillOrder: (id, filledAmount, avgPrice, pnl, fee) => {
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === id
              ? {
                ...order,
                status: "filled",
                filledAmount,
                avgPrice,
                pnl,
                fee,
              }
              : order
          ),
        }));
      },
      checkAndFillOrders: (symbol, currentPrice) => {
        const state = get();
        const openOrdersForSymbol = state.orders.filter(
          (order) => order.status === "open" && order.symbol === symbol && order.orderType === "Limit"
        );

        openOrdersForSymbol.forEach((order) => {
          let shouldFill = false;

          if (order.type === "buy") {
            // Buy order: Fill when current price drops to or below limit price
            shouldFill = currentPrice <= order.price;
          } else if (order.type === "sell") {
            // Sell order: Fill when current price rises to or above limit price
            shouldFill = currentPrice >= order.price;
          }

          if (shouldFill) {
            const filledAmount = order.amount;
            const avgPrice = currentPrice;
            const fee = (filledAmount * avgPrice) * 0.001;

            // Calculate PnL if this is a TP/SL order closing a position
            let pnl = 0;
            if (order.parentPositionId) {
              const parentPosition = state.orders.find((o) => o.id === order.parentPositionId);
              if (parentPosition && parentPosition.status === "filled") {
                const entryPrice = parentPosition.avgPrice || parentPosition.price;
                const priceDiff = parentPosition.type === "buy"
                  ? avgPrice - entryPrice
                  : entryPrice - avgPrice;
                pnl = priceDiff * filledAmount * parentPosition.leverage;
              }
            }

            // Use set to update the order and handle position closing
            set((prevState) => {
              let updatedOrders = prevState.orders.map((o) => {
                if (o.id === order.id) {
                  return {
                    ...o,
                    status: "filled" as const,
                    filledAmount,
                    avgPrice,
                    fee,
                    pnl,
                  };
                }
                return o;
              });

              // If this is a TP/SL order, close the parent position and cancel the other TP/SL order
              if (order.parentPositionId) {
                const parentPosition = updatedOrders.find((o) => o.id === order.parentPositionId);
                
                // Update balance: refund margin + add profits when closing position via TP/SL
                if (parentPosition && parentPosition.status === "filled") {
                  const balanceStore = useBalanceStore.getState();
                  const currentBalance = balanceStore.availableBalance;
                  const marginRefund = parentPosition.margin;
                  const profitToAdd = pnl > 0 ? pnl : 0;
                  
                  // Refund margin + add profits (if any)
                  balanceStore.setAvailableBalance(currentBalance + marginRefund + profitToAdd);
                }
                
                updatedOrders = updatedOrders.map((o) => {
                  // Close the parent position
                  if (o.id === order.parentPositionId && o.status === "filled") {
                    return {
                      ...o,
                      status: "cancelled" as const,
                      pnl: o.pnl === undefined || o.pnl === 0 ? pnl : o.pnl,
                    };
                  }
                  // Cancel the other TP/SL order (OCO - One Cancels Other)
                  if (
                    o.parentPositionId === order.parentPositionId &&
                    o.id !== order.id &&
                    o.status === "open" &&
                    o.tpSlType &&
                    o.tpSlType !== order.tpSlType
                  ) {
                    // Refund margin for cancelled TP/SL order
                    const balanceStore = useBalanceStore.getState();
                    const currentBalance = balanceStore.availableBalance;
                    balanceStore.setAvailableBalance(currentBalance + o.margin);
                    
                    return {
                      ...o,
                      status: "cancelled" as const,
                    };
                  }
                  return o;
                });
              }

              return { orders: updatedOrders };
            });
          }
        });
      },
      getOpenOrders: () => {
        return get().orders.filter((order) => order.status === "open");
      },
      getFilledOrders: () => {
        return get()
          .orders.filter((order) => order.status === "filled")
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      },
    }),
    {
      name: "orders-storage",
    }
  )
);

