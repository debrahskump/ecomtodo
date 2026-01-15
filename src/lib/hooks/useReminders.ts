'use client';

import { useEffect, useState, useCallback } from 'react';
import { useApp } from '@/lib/context/AppContext';
import { Task } from '@/types';
import { isPast, isFuture, addMinutes, isWithinInterval, subMinutes } from 'date-fns';

export interface ReminderNotification {
  taskId: string;
  taskTitle: string;
  categoryId: string;
  dueAt: string;
  type: 'upcoming' | 'overdue' | 'reminder';
  reminderId?: string;
}

export function useReminders() {
  const { state, updateTask } = useApp();
  const [notifications, setNotifications] = useState<ReminderNotification[]>([]);
  const [hasNotificationPermission, setHasNotificationPermission] = useState(false);

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        setHasNotificationPermission(true);
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then((permission) => {
          setHasNotificationPermission(permission === 'granted');
        });
      }
    }
  }, []);

  // Check for due tasks and reminders
  const checkReminders = useCallback(() => {
    const now = new Date();
    const newNotifications: ReminderNotification[] = [];
    const { defaultReminderLeadTime } = state.settings;

    state.tasks.forEach((task) => {
      if (task.status === 'done') return;

      // Check if task is overdue
      if (task.dueAt && isPast(new Date(task.dueAt))) {
        newNotifications.push({
          taskId: task.id,
          taskTitle: task.title,
          categoryId: task.categoryId,
          dueAt: task.dueAt,
          type: 'overdue',
        });
      }
      // Check if task is upcoming (within default lead time)
      else if (task.dueAt) {
        const dueDate = new Date(task.dueAt);
        const reminderWindow = subMinutes(dueDate, defaultReminderLeadTime);

        if (isWithinInterval(now, { start: reminderWindow, end: dueDate })) {
          newNotifications.push({
            taskId: task.id,
            taskTitle: task.title,
            categoryId: task.categoryId,
            dueAt: task.dueAt,
            type: 'upcoming',
          });
        }
      }

      // Check custom reminders
      task.reminders?.forEach((reminder) => {
        if (!reminder.enabled) return;

        const reminderTime = new Date(reminder.time);

        // Check if reminder should fire (within last minute and not already triggered)
        if (
          isWithinInterval(now, {
            start: subMinutes(reminderTime, 1),
            end: addMinutes(reminderTime, 1),
          }) &&
          (!reminder.lastTriggeredAt ||
            new Date(reminder.lastTriggeredAt) < subMinutes(now, 5))
        ) {
          newNotifications.push({
            taskId: task.id,
            taskTitle: task.title,
            categoryId: task.categoryId,
            dueAt: task.dueAt || '',
            type: 'reminder',
            reminderId: reminder.id,
          });

          // Mark reminder as triggered
          const updatedReminders = task.reminders?.map((r) =>
            r.id === reminder.id
              ? { ...r, lastTriggeredAt: now.toISOString() }
              : r
          );
          updateTask(task.id, { reminders: updatedReminders });
        }
      });
    });

    setNotifications(newNotifications);

    // Show browser notification for new reminders
    if (hasNotificationPermission && newNotifications.length > 0) {
      const newReminder = newNotifications.find((n) => n.type === 'reminder');
      if (newReminder) {
        new Notification('Task Reminder', {
          body: newReminder.taskTitle,
          icon: '/favicon.ico',
          tag: newReminder.taskId,
        });
      }
    }
  }, [state.tasks, state.settings, hasNotificationPermission, updateTask]);

  // Check reminders every minute
  useEffect(() => {
    checkReminders();
    const interval = setInterval(checkReminders, 60000);
    return () => clearInterval(interval);
  }, [checkReminders]);

  // Snooze a reminder
  const snoozeReminder = useCallback(
    (taskId: string, reminderId: string | undefined, minutes: number) => {
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return;

      if (reminderId && task.reminders) {
        const updatedReminders = task.reminders.map((r) =>
          r.id === reminderId
            ? { ...r, time: addMinutes(new Date(), minutes).toISOString() }
            : r
        );
        updateTask(taskId, { reminders: updatedReminders });
      }

      // Remove from current notifications
      setNotifications((prev) =>
        prev.filter(
          (n) => !(n.taskId === taskId && n.reminderId === reminderId)
        )
      );
    },
    [state.tasks, updateTask]
  );

  // Dismiss a notification
  const dismissNotification = useCallback(
    (taskId: string, reminderId?: string) => {
      setNotifications((prev) =>
        prev.filter(
          (n) => !(n.taskId === taskId && n.reminderId === reminderId)
        )
      );
    },
    []
  );

  // Get overdue count
  const overdueCount = notifications.filter((n) => n.type === 'overdue').length;
  const upcomingCount = notifications.filter((n) => n.type === 'upcoming').length;

  return {
    notifications,
    overdueCount,
    upcomingCount,
    hasNotificationPermission,
    snoozeReminder,
    dismissNotification,
    checkReminders,
  };
}
