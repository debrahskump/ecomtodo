'use client';

import { formatDistanceToNow, format } from 'date-fns';
import { Bell, Clock, AlertTriangle, X, AlarmClock } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useApp } from '@/lib/context/AppContext';
import { ReminderNotification } from '@/lib/hooks/useReminders';

interface ReminderCenterProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  notifications: ReminderNotification[];
  snoozeOptions: number[];
  onSnooze: (taskId: string, reminderId: string | undefined, minutes: number) => void;
  onDismiss: (taskId: string, reminderId?: string) => void;
}

export function ReminderCenter({
  open,
  onOpenChange,
  notifications,
  snoozeOptions,
  onSnooze,
  onDismiss,
}: ReminderCenterProps) {
  const { state } = useApp();

  const getCategory = (categoryId: string) =>
    state.categories.find((c) => c.id === categoryId);

  const formatSnoozeOption = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    if (minutes === 60) return '1 hour';
    if (minutes < 1440) return `${minutes / 60} hours`;
    return `${minutes / 1440} day${minutes > 1440 ? 's' : ''}`;
  };

  const overdueNotifications = notifications.filter((n) => n.type === 'overdue');
  const upcomingNotifications = notifications.filter((n) => n.type === 'upcoming');
  const reminderNotifications = notifications.filter((n) => n.type === 'reminder');

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Reminder Center
          </SheetTitle>
          <SheetDescription>
            View upcoming and overdue tasks
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-10rem)] mt-6">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
              <Bell className="h-12 w-12 mb-4 opacity-20" />
              <p className="text-sm">No reminders or overdue tasks</p>
              <p className="text-xs mt-1">You&apos;re all caught up!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Overdue Tasks */}
              {overdueNotifications.length > 0 && (
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-medium text-destructive mb-3">
                    <AlertTriangle className="h-4 w-4" />
                    Overdue ({overdueNotifications.length})
                  </h3>
                  <div className="space-y-2">
                    {overdueNotifications.map((notification) => {
                      const category = getCategory(notification.categoryId);
                      return (
                        <NotificationCard
                          key={`${notification.taskId}-overdue`}
                          notification={notification}
                          categoryColor={category?.color || '#64748b'}
                          categoryName={category?.name || 'Unknown'}
                          snoozeOptions={snoozeOptions}
                          onSnooze={onSnooze}
                          onDismiss={onDismiss}
                          formatSnoozeOption={formatSnoozeOption}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Active Reminders */}
              {reminderNotifications.length > 0 && (
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-medium text-amber-600 mb-3">
                    <AlarmClock className="h-4 w-4" />
                    Reminders ({reminderNotifications.length})
                  </h3>
                  <div className="space-y-2">
                    {reminderNotifications.map((notification) => {
                      const category = getCategory(notification.categoryId);
                      return (
                        <NotificationCard
                          key={`${notification.taskId}-${notification.reminderId}`}
                          notification={notification}
                          categoryColor={category?.color || '#64748b'}
                          categoryName={category?.name || 'Unknown'}
                          snoozeOptions={snoozeOptions}
                          onSnooze={onSnooze}
                          onDismiss={onDismiss}
                          formatSnoozeOption={formatSnoozeOption}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Upcoming Tasks */}
              {upcomingNotifications.length > 0 && (
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-medium text-blue-600 mb-3">
                    <Clock className="h-4 w-4" />
                    Coming Up ({upcomingNotifications.length})
                  </h3>
                  <div className="space-y-2">
                    {upcomingNotifications.map((notification) => {
                      const category = getCategory(notification.categoryId);
                      return (
                        <NotificationCard
                          key={`${notification.taskId}-upcoming`}
                          notification={notification}
                          categoryColor={category?.color || '#64748b'}
                          categoryName={category?.name || 'Unknown'}
                          snoozeOptions={snoozeOptions}
                          onSnooze={onSnooze}
                          onDismiss={onDismiss}
                          formatSnoozeOption={formatSnoozeOption}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

interface NotificationCardProps {
  notification: ReminderNotification;
  categoryColor: string;
  categoryName: string;
  snoozeOptions: number[];
  onSnooze: (taskId: string, reminderId: string | undefined, minutes: number) => void;
  onDismiss: (taskId: string, reminderId?: string) => void;
  formatSnoozeOption: (minutes: number) => string;
}

function NotificationCard({
  notification,
  categoryColor,
  categoryName,
  snoozeOptions,
  onSnooze,
  onDismiss,
  formatSnoozeOption,
}: NotificationCardProps) {
  return (
    <div className="flex items-start gap-3 rounded-lg border p-3 bg-card">
      <div
        className="w-1 h-full min-h-[3rem] rounded-full shrink-0"
        style={{ backgroundColor: categoryColor }}
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{notification.taskTitle}</p>
        <div className="flex items-center gap-2 mt-1">
          <Badge variant="outline" className="text-xs">
            {categoryName}
          </Badge>
          {notification.dueAt && (
            <span className="text-xs text-muted-foreground">
              {notification.type === 'overdue'
                ? `${formatDistanceToNow(new Date(notification.dueAt))} overdue`
                : `Due ${format(new Date(notification.dueAt), 'MMM d, h:mm a')}`}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        {notification.type !== 'upcoming' && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Clock className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {snoozeOptions.map((minutes) => (
                <DropdownMenuItem
                  key={minutes}
                  onClick={() =>
                    onSnooze(notification.taskId, notification.reminderId, minutes)
                  }
                >
                  Snooze {formatSnoozeOption(minutes)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => onDismiss(notification.taskId, notification.reminderId)}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
