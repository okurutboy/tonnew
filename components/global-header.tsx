"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Menu,
  Search,
  Bell,
  Wallet,
  User,
  Settings,
  LogOut,
  ChevronDown,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useBalanceStore } from "@/lib/balance-store";

interface GlobalHeaderProps {
  userName?: string;
  userId?: string;
  avatarUrl?: string;
  avatarFallback?: string;
}

export function GlobalHeader({
  userName = "Dianne Russell",
  userId = "492-482-923",
  avatarUrl,
  avatarFallback = "DR",
}: GlobalHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const getFormattedTotalBalance = useBalanceStore((state) => state.getFormattedTotalBalance);
  const totalBalance = getFormattedTotalBalance();

  const isHomePage = pathname === "/";
  const isTradePage = pathname?.startsWith("/trade");

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center justify-between px-4 py-3 max-w-md mx-auto">
        {/* Left Section - Logo/Menu */}
        <div className="flex items-center gap-3">
          {!isHomePage && (
            <button
              onClick={() => router.back()}
              className="h-9 w-9 rounded-lg flex items-center justify-center hover:bg-muted/50 transition-colors"
            >
              <Menu className="h-5 w-5 text-foreground" />
            </button>
          )}
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-xs font-bold text-background">v0</span>
            </div>
            {isHomePage && (
              <span className="font-bold text-sm text-foreground">Trading</span>
            )}
          </Link>
        </div>

        {/* Center Section - Balance (on home page) */}
        {isHomePage && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/30 border border-border/30">
            <Wallet className="h-4 w-4 text-muted-foreground" />
            <div className="flex flex-col">
              <span className="text-[10px] text-muted-foreground uppercase">Balance</span>
              <span className="text-sm font-bold text-foreground">{totalBalance}</span>
            </div>
          </div>
        )}

        {/* Right Section - Actions */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="h-9 w-9 rounded-lg flex items-center justify-center hover:bg-muted/50 transition-colors relative"
          >
            <Search className="h-5 w-5 text-foreground" />
          </button>

          {/* Notifications */}
          <DropdownMenu open={notificationsOpen} onOpenChange={setNotificationsOpen}>
            <DropdownMenuTrigger asChild>
              <button className="h-9 w-9 rounded-lg flex items-center justify-center hover:bg-muted/50 transition-colors relative">
                <Bell className="h-5 w-5 text-foreground" />
                <div className="absolute top-1.5 right-1.5 h-2 w-2 bg-secondary rounded-full ring-2 ring-background" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 bg-card border-border shadow-xl">
              <div className="p-3 border-b border-border/30">
                <h3 className="font-bold text-sm">Notifications</h3>
              </div>
              <div className="p-4 text-center text-sm text-muted-foreground">
                No new notifications
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Profile */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 h-9 px-2 rounded-lg hover:bg-muted/50 transition-colors">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={avatarUrl} alt={userName} />
                  <AvatarFallback className="bg-primary/20 text-primary font-semibold text-xs">
                    {avatarFallback}
                  </AvatarFallback>
                </Avatar>
                {isHomePage && (
                  <div className="hidden sm:flex flex-col items-start">
                    <span className="text-xs font-semibold text-foreground leading-tight">
                      {userName}
                    </span>
                    <span className="text-[10px] text-muted-foreground leading-tight">
                      {userId}
                    </span>
                  </div>
                )}
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-card border-border shadow-xl">
              <div className="p-3 border-b border-border/30">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={avatarUrl} alt={userName} />
                    <AvatarFallback className="bg-primary/20 text-primary font-semibold">
                      {avatarFallback}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate">{userName}</div>
                    <div className="text-xs text-muted-foreground truncate">ID: {userId}</div>
                  </div>
                </div>
              </div>
              <div className="p-2">
                <DropdownMenuItem className="cursor-pointer">
                  <User className="h-4 w-4 mr-2" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer">
                  <Wallet className="h-4 w-4 mr-2" />
                  <span>Balance: {totalBalance}</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer">
                  <Settings className="h-4 w-4 mr-2" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer text-secondary">
                  <LogOut className="h-4 w-4 mr-2" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

