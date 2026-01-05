// Single source of truth for all cryptocurrency coin data
// Used in both trade page and homepage

export interface CoinData {
    symbol: string;
    name: string;
    icon: string;
    logoUrl?: string; // URL to coin logo image
    // Default/initial values (will be updated by live data)
    price?: string;
    change?: string;
    changeAmount?: string;
    trend?: "up" | "down";
    marketCap?: string;
    volume?: string;
    high?: string;
    low?: string;
}

// Local logo paths from public/logos folder
const COIN_LOGO_URLS: Record<string, string> = {
    BTC: "/logos/btc.png",
    ETH: "/logos/eth.png",
    SOL: "/logos/sol.png",
    BNB: "/logos/bnb.png",
    ADA: "/logos/ada.png",
    XRP: "/logos/xrp.png",
};

// All available coins with their icons and logo URLs
export const ALL_COINS: CoinData[] = [
    {
        symbol: "BTC",
        name: "Bitcoin",
        icon: "₿",
        logoUrl: COIN_LOGO_URLS.BTC,
        price: "107,266.52",
        change: "-2.00%",
        changeAmount: "-2,145.33",
        trend: "down",
        marketCap: "$2.1T",
        volume: "$45.2B",
        high: "109,850.00",
        low: "105,200.50",
    },
    {
        symbol: "ETH",
        name: "Ethereum",
        icon: "Ξ",
        logoUrl: COIN_LOGO_URLS.ETH,
        price: "3,842.15",
        change: "+1.25%",
        changeAmount: "+47.53",
        trend: "up",
        marketCap: "$468B",
        volume: "$18.9B",
        high: "3,950.00",
        low: "3,750.25",
    },
    {
        symbol: "SOL",
        name: "Solana",
        icon: "◎",
        logoUrl: COIN_LOGO_URLS.SOL,
        price: "184.42",
        change: "+4.12%",
        changeAmount: "+7.30",
        trend: "up",
        marketCap: "$82.5B",
        volume: "$3.2B",
        high: "188.50",
        low: "175.80",
    },
    {
        symbol: "BNB",
        name: "BNB",
        icon: "BNB",
        logoUrl: COIN_LOGO_URLS.BNB,
        price: "612.30",
        change: "-1.98%",
        changeAmount: "-12.36",
        trend: "down",
        marketCap: "$92B",
        volume: "$1.8B",
        high: "625.00",
        low: "600.00",
    },
    {
        symbol: "ADA",
        name: "Cardano",
        icon: "ADA",
        logoUrl: COIN_LOGO_URLS.ADA,
        price: "0.52",
        change: "+6.12%",
        changeAmount: "+0.03",
        trend: "up",
        marketCap: "$18.5B",
        volume: "$450M",
        high: "0.55",
        low: "0.48",
    },
    {
        symbol: "XRP",
        name: "Ripple",
        icon: "XRP",
        logoUrl: COIN_LOGO_URLS.XRP,
        price: "0.64",
        change: "-3.03%",
        changeAmount: "-0.02",
        trend: "down",
        marketCap: "$35B",
        volume: "$1.2B",
        high: "0.68",
        low: "0.62",
    },
];

// Helper function to get coin by symbol
export function getCoinBySymbol(symbol: string): CoinData | undefined {
    return ALL_COINS.find((coin) => coin.symbol.toUpperCase() === symbol.toUpperCase());
}

// Get all coin symbols for WebSocket connections
export function getAllCoinSymbols(): string[] {
    return ALL_COINS.map((coin) => coin.symbol);
}

// Get coins for trading (used in trade page switcher)
export function getTradingCoins() {
    return ALL_COINS.map(({ symbol, name, price, change, marketCap, volume, high, low }) => ({
        symbol,
        name,
        price: price || "0",
        change: change || "0%",
        marketCap: marketCap || "$0",
        volume: volume || "$0",
        high: high || "0",
        low: low || "0",
    }));
}

// Get coins for homepage market display
export function getMarketCoins() {
    return ALL_COINS.map((coin) => ({
        symbol: coin.symbol,
        name: coin.name,
        price: coin.price || "0",
        change: coin.change || "0%",
        changeAmount: coin.changeAmount || "0",
        trend: (coin.trend || "up") as "up" | "down",
        marketCap: coin.marketCap || "$0",
        volume: coin.volume || "$0",
        icon: coin.icon,
        logoUrl: coin.logoUrl,
    }));
}

