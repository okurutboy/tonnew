"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface BalanceStore {
  availableBalance: number; // Available USDT for trading
  totalBalance: number; // Total portfolio balance
  setAvailableBalance: (balance: number) => void;
  setTotalBalance: (balance: number) => void;
  getFormattedAvailableBalance: () => string;
  getFormattedTotalBalance: () => string;
}

export const useBalanceStore = create<BalanceStore>()(
  persist(
    (set, get) => ({
      availableBalance: 14000, // Available USDT for trading (14k)
      totalBalance: 14000, // Total portfolio balance (14k)
      setAvailableBalance: (balance) => set({ availableBalance: balance }),
      setTotalBalance: (balance) => set({ totalBalance: balance }),
      getFormattedAvailableBalance: () => {
        return `${get().availableBalance.toFixed(2)} USDT`;
      },
      getFormattedTotalBalance: () => {
        return `$${get().totalBalance.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`;
      },
    }),
    {
      name: "balance-storage",
    }
  )
);

