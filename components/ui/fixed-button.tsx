"use client";

import * as React from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const fixedButtonVariants = cva(
  "fixed z-50 transition-all duration-300",
  {
    variants: {
      position: {
        "bottom-right": "bottom-4 right-4",
        "bottom-left": "bottom-4 left-4",
        "bottom-center": "bottom-4 left-1/2 -translate-x-1/2",
        "top-right": "top-4 right-4",
        "top-left": "top-4 left-4",
        "top-center": "top-4 left-1/2 -translate-x-1/2",
      },
      size: {
        default: "h-12 w-12 rounded-full shadow-lg",
        sm: "h-10 w-10 rounded-full shadow-md",
        lg: "h-14 w-14 rounded-full shadow-xl",
      },
    },
    defaultVariants: {
      position: "bottom-right",
      size: "default",
    },
  }
);

interface FixedButtonProps
  extends React.ComponentProps<typeof Button>,
    VariantProps<typeof fixedButtonVariants> {
  position?: "bottom-right" | "bottom-left" | "bottom-center" | "top-right" | "top-left" | "top-center";
  showOnScroll?: boolean;
}

export function FixedButton({
  className,
  position,
  size,
  showOnScroll = false,
  children,
  ...props
}: FixedButtonProps) {
  const [isVisible, setIsVisible] = React.useState(!showOnScroll);

  React.useEffect(() => {
    if (!showOnScroll) return;

    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsVisible(scrollY > 300); // Show after scrolling 300px
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [showOnScroll]);

  return (
    <Button
      className={cn(
        fixedButtonVariants({ position, size }),
        !isVisible && showOnScroll && "opacity-0 pointer-events-none",
        isVisible && showOnScroll && "opacity-100 pointer-events-auto",
        className
      )}
      {...props}
    >
      {children}
    </Button>
  );
}

