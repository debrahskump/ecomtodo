'use client';

import { useState, useCallback, ReactNode, createContext, useContext } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useApp } from '@/lib/context/AppContext';
import { useKeyboardShortcuts } from '@/lib/hooks/useKeyboardShortcuts';
import { useReminders } from '@/lib/hooks/useReminders';
import { Header } from './Header';
import { ReminderCenter } from './ReminderCenter';
import { QuickAddModal } from '@/components/tasks/QuickAddModal';
import { SearchModal } from '@/components/tasks/SearchModal';
import { TaskDrawer } from '@/components/tasks/TaskDrawer';
import { Task } from '@/types';

// Context for AppShell actions
interface AppShellContextType {
  onQuickAdd: (categoryId?: string) => void;
  onEditTask: (task: Task) => void;
}

const AppShellContext = createContext<AppShellContextType | null>(null);

export function useAppShell() {
  const context = useContext(AppShellContext);
  if (!context) {
    throw new Error('useAppShell must be used within AppShell');
  }
  return context;
}

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { state } = useApp();

  // Modal states
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [reminderCenterOpen, setReminderCenterOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [taskDrawerOpen, setTaskDrawerOpen] = useState(false);
  const [quickAddCategoryId, setQuickAddCategoryId] = useState<string | undefined>();

  // Reminders
  const {
    notifications,
    overdueCount,
    upcomingCount,
    snoozeReminder,
    dismissNotification,
  } = useReminders();

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onQuickAdd: () => setQuickAddOpen(true),
    onSearch: () => setSearchOpen(true),
    onToggleView: () => {
      if (pathname === '/all-tasks') {
        router.push('/');
      } else if (pathname === '/') {
        router.push('/all-tasks');
      }
    },
    onEscape: () => {
      if (quickAddOpen) setQuickAddOpen(false);
      if (searchOpen) setSearchOpen(false);
      if (taskDrawerOpen) setTaskDrawerOpen(false);
      if (reminderCenterOpen) setReminderCenterOpen(false);
    },
  });

  const handleQuickAdd = useCallback((categoryId?: string) => {
    setQuickAddCategoryId(categoryId);
    setQuickAddOpen(true);
  }, []);

  const handleEditTask = useCallback((task: Task) => {
    setSelectedTask(task);
    setTaskDrawerOpen(true);
  }, []);

  const handleSearchSelect = useCallback((task: Task) => {
    setSelectedTask(task);
    setTaskDrawerOpen(true);
  }, []);

  // Show loading state
  if (state.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-sm text-muted-foreground">Loading your tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <AppShellContext.Provider value={{ onQuickAdd: handleQuickAdd, onEditTask: handleEditTask }}>
      <div className="min-h-screen flex flex-col">
        <Header
          onQuickAdd={() => handleQuickAdd()}
          onSearch={() => setSearchOpen(true)}
          onReminderCenter={() => setReminderCenterOpen(true)}
          reminderCount={overdueCount + upcomingCount}
        />

        <main className="flex-1 container py-6 px-4">
          {children}
        </main>

        {/* Global modals */}
        <QuickAddModal
          open={quickAddOpen}
          onOpenChange={setQuickAddOpen}
          defaultCategoryId={quickAddCategoryId}
        />

        <SearchModal
          open={searchOpen}
          onOpenChange={setSearchOpen}
          onSelectTask={handleSearchSelect}
        />

        <ReminderCenter
          open={reminderCenterOpen}
          onOpenChange={setReminderCenterOpen}
          notifications={notifications}
          snoozeOptions={state.settings.snoozeOptions}
          onSnooze={snoozeReminder}
          onDismiss={dismissNotification}
        />

        <TaskDrawer
          task={selectedTask}
          open={taskDrawerOpen}
          onOpenChange={setTaskDrawerOpen}
        />
      </div>
    </AppShellContext.Provider>
  );
}
