import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Coin {
  symbol: string;
  name: string;
  price: string;
  change: string;
  marketCap: string;
  volume: string;
  high: string;
  low: string;
}

interface CoinStore {
  selectedCoin: Coin;
  setSelectedCoin: (coin: Coin) => void;
}

const DEFAULT_COIN: Coin = {
  symbol: "BTC",
  name: "Bitcoin",
  price: "107,266.52",
  change: "-2.00%",
  marketCap: "$2.1T",
  volume: "$45.2B",
  high: "109,850.00",
  low: "105,200.50",
};

export const useCoinStore = create<CoinStore>()(
  persist(
    (set) => ({
      selectedCoin: DEFAULT_COIN,
      setSelectedCoin: (coin) => set({ selectedCoin: coin }),
    }),
    {
      name: "selected-coin-storage",
    }
  )
);
