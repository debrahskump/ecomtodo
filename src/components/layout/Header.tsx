'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Plus, Search, Bell, Settings, LayoutGrid, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { getShortcutKey } from '@/lib/hooks/useKeyboardShortcuts';

interface HeaderProps {
  onQuickAdd: () => void;
  onSearch: () => void;
  onReminderCenter: () => void;
  reminderCount: number;
}

export function Header({
  onQuickAdd,
  onSearch,
  onReminderCenter,
  reminderCount,
}: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();

  const isAllTasks = pathname === '/all-tasks';
  const isSettings = pathname === '/settings';

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center justify-between px-4">
        {/* Left: Logo/Title */}
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold tracking-tight">
            ecomtodo
          </h1>

          {/* Navigation */}
          <nav className="flex items-center gap-1">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={!isAllTasks && !isSettings ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => router.push('/')}
                    className="gap-2"
                  >
                    <LayoutGrid className="h-4 w-4" />
                    <span className="hidden sm:inline">Categories</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>View by Category</TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={isAllTasks ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => router.push('/all-tasks')}
                    className="gap-2"
                  >
                    <List className="h-4 w-4" />
                    <span className="hidden sm:inline">All Tasks</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  View All Tasks ({getShortcutKey('toggleView')})
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </nav>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onSearch}
                  className="gap-2"
                >
                  <Search className="h-4 w-4" />
                  <span className="hidden sm:inline">Search</span>
                  <kbd className="pointer-events-none hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
                    /
                  </kbd>
                </Button>
              </TooltipTrigger>
              <TooltipContent>{getShortcutKey('search')}</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="default"
                  size="sm"
                  onClick={onQuickAdd}
                  className="gap-2"
                >
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">Add Task</span>
                  <kbd className="pointer-events-none hidden h-5 select-none items-center gap-1 rounded border bg-primary-foreground/20 px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
                    N
                  </kbd>
                </Button>
              </TooltipTrigger>
              <TooltipContent>{getShortcutKey('quickAdd')}</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onReminderCenter}
                  className="relative"
                >
                  <Bell className="h-4 w-4" />
                  {reminderCount > 0 && (
                    <Badge
                      variant="destructive"
                      className="absolute -right-1 -top-1 h-5 w-5 rounded-full p-0 text-xs flex items-center justify-center"
                    >
                      {reminderCount > 9 ? '9+' : reminderCount}
                    </Badge>
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>Reminders</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={isSettings ? 'secondary' : 'ghost'}
                  size="icon"
                  onClick={() => router.push('/settings')}
                >
                  <Settings className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Settings</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </header>
  );
}
