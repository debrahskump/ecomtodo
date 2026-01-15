'use client';

import { useMemo } from 'react';
import { LayoutGrid, Plus } from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { useAppShell } from '@/components/layout/AppShell';
import { CategorySection } from '@/components/tasks/CategorySection';
import { Button } from '@/components/ui/button';

export default function CategoriesPage() {
  const { state } = useApp();
  const { onQuickAdd, onEditTask } = useAppShell();

  // Group tasks by category
  const tasksByCategory = useMemo(() => {
    const grouped: Record<string, typeof state.tasks> = {};

    state.categories.forEach((cat) => {
      grouped[cat.id] = [];
    });

    state.tasks.forEach((task) => {
      if (grouped[task.categoryId]) {
        grouped[task.categoryId].push(task);
      }
    });

    return grouped;
  }, [state.tasks, state.categories]);

  // Sort categories by order
  const sortedCategories = useMemo(
    () => [...state.categories].sort((a, b) => a.order - b.order),
    [state.categories]
  );

  // Calculate stats
  const totalTasks = state.tasks.length;
  const todoTasks = state.tasks.filter((t) => t.status === 'todo').length;
  const doingTasks = state.tasks.filter((t) => t.status === 'doing').length;
  const doneTasks = state.tasks.filter((t) => t.status === 'done').length;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <LayoutGrid className="h-6 w-6" />
            Categories
          </h1>
          <p className="text-muted-foreground mt-1">
            {totalTasks} tasks total &middot; {todoTasks} to do &middot; {doingTasks} in progress &middot; {doneTasks} done
          </p>
        </div>
        <Button onClick={() => onQuickAdd()} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Task
        </Button>
      </div>

      {/* Empty state */}
      {sortedCategories.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <LayoutGrid className="h-16 w-16 text-muted-foreground/30 mb-4" />
          <h2 className="text-lg font-medium">No categories yet</h2>
          <p className="text-muted-foreground mt-1 max-w-md">
            Create categories in Settings to organize your tasks by type of work.
          </p>
          <Button variant="outline" className="mt-4" asChild>
            <a href="/settings">Go to Settings</a>
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {sortedCategories.map((category) => (
            <CategorySection
              key={category.id}
              category={category}
              tasks={tasksByCategory[category.id] || []}
              onEditTask={onEditTask}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      )}

      {/* Quick tip for empty users */}
      {totalTasks === 0 && sortedCategories.length > 0 && (
        <div className="rounded-lg border border-dashed p-6 text-center">
          <h3 className="font-medium">Get started</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Press <kbd className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">N</kbd> or click &quot;Add Task&quot; to create your first task.
          </p>
        </div>
      )}
    </div>
  );
}
