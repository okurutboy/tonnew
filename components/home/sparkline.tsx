import { cn } from "@/lib/utils";

interface SparklineProps {
  trend: "up" | "down";
  className?: string;
}

export function Sparkline({ trend, className }: SparklineProps) {
  // Create a more realistic jagged line pattern
  const points = trend === "up" 
    ? "0,14 3,12 5,10 7,8 9,6 11,4 13,3 15,2 17,1 20,0"
    : "0,2 3,4 5,6 7,8 9,10 11,12 13,13 15,14 17,15 20,16";
  
  const color = trend === "up" 
    ? "oklch(0.75 0.15 150)" // Primary green
    : "oklch(0.65 0.18 30)"; // Secondary red/orange
  
  return (
    <svg
      width="40"
      height="16"
      viewBox="0 0 40 16"
      className={cn("overflow-visible", className)}
    >
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

