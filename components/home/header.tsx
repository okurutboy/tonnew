import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bell, Search } from "lucide-react";

interface HeaderProps {
  userName: string;
  userId: string;
  avatarUrl?: string;
  avatarFallback?: string;
}

export function Header({ 
  userName, 
  userId, 
  avatarUrl, 
  avatarFallback 
}: HeaderProps) {
  return (
    <div className="relative px-4 pt-3 pb-4">
      {/* Time - Status Bar */}
      <div className="absolute top-3 left-4 text-xs font-medium text-foreground">
        9:41
      </div>

      {/* User Info and Navigation */}
      <div className="flex items-center justify-between mt-6">
        <div className="flex items-center gap-3 flex-1">
          <Avatar className="h-12 w-12">
            <AvatarImage src={avatarUrl} alt={userName} />
            <AvatarFallback className="bg-muted text-foreground font-semibold">
              {avatarFallback || userName.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="font-semibold text-sm">{userName}</div>
            <div className="text-xs text-muted-foreground">ID: {userId}</div>
          </div>
        </div>

        {/* Navigation Icons */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-muted/50 flex items-center justify-center hover:bg-muted transition-colors cursor-pointer">
            <Search className="h-5 w-5 text-foreground" />
          </div>
          <div className="relative">
            <div className="h-10 w-10 rounded-full bg-muted/50 flex items-center justify-center hover:bg-muted transition-colors cursor-pointer">
              <Bell className="h-5 w-5 text-foreground" />
            </div>
            <div className="absolute -top-1 -right-1 h-2.5 w-2.5 bg-secondary rounded-full ring-2 ring-background" />
          </div>
        </div>
      </div>
    </div>
  );
}

