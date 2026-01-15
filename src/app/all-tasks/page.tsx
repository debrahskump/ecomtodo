'use client';

import { useState, useMemo } from 'react';
import { List, Plus, Search } from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import { useAppShell } from '@/components/layout/AppShell';
import { TaskCard } from '@/components/tasks/TaskCard';
import { TaskFiltersBar } from '@/components/tasks/TaskFilters';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TaskFilters, SortConfig } from '@/types';

export default function AllTasksPage() {
  const { state } = useApp();
  const { onQuickAdd, onEditTask } = useAppShell();

  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<TaskFilters>({
    categories: [],
    priorities: [],
    statuses: [],
    dateRange: undefined,
    searchQuery: '',
  });
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    field: 'priority',
    direction: 'asc',
  });

  // Filter and sort tasks
  const filteredAndSortedTasks = useMemo(() => {
    let result = [...state.tasks];

    // Apply search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (task) =>
          task.title.toLowerCase().includes(query) ||
          task.description?.toLowerCase().includes(query)
      );
    }

    // Apply category filter
    if (filters.categories.length > 0) {
      result = result.filter((task) => filters.categories.includes(task.categoryId));
    }

    // Apply priority filter
    if (filters.priorities.length > 0) {
      result = result.filter((task) => filters.priorities.includes(task.priority));
    }

    // Apply status filter
    if (filters.statuses.length > 0) {
      result = result.filter((task) => filters.statuses.includes(task.status));
    }

    // Apply date range filter
    if (filters.dateRange?.start || filters.dateRange?.end) {
      result = result.filter((task) => {
        if (!task.dueAt) return false;
        const dueDate = new Date(task.dueAt);

        if (filters.dateRange?.start && dueDate < new Date(filters.dateRange.start)) {
          return false;
        }
        if (filters.dateRange?.end && dueDate > new Date(filters.dateRange.end)) {
          return false;
        }
        return true;
      });
    }

    // Sort
    result.sort((a, b) => {
      let comparison = 0;

      switch (sortConfig.field) {
        case 'priority': {
          const priorityA = state.priorities.find((p) => p.id === a.priority)?.order ?? 999;
          const priorityB = state.priorities.find((p) => p.id === b.priority)?.order ?? 999;
          comparison = priorityA - priorityB;
          break;
        }
        case 'dueDate': {
          if (!a.dueAt && !b.dueAt) comparison = 0;
          else if (!a.dueAt) comparison = 1;
          else if (!b.dueAt) comparison = -1;
          else comparison = new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
          break;
        }
        case 'createdAt': {
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        }
        case 'category': {
          const catA = state.categories.find((c) => c.id === a.categoryId)?.order ?? 999;
          const catB = state.categories.find((c) => c.id === b.categoryId)?.order ?? 999;
          comparison = catA - catB;
          break;
        }
      }

      // Always put done tasks at the end
      if (a.status === 'done' && b.status !== 'done') return 1;
      if (a.status !== 'done' && b.status === 'done') return -1;

      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [state.tasks, state.priorities, state.categories, searchQuery, filters, sortConfig]);

  // Calculate stats
  const totalTasks = filteredAndSortedTasks.length;
  const todoTasks = filteredAndSortedTasks.filter((t) => t.status === 'todo').length;
  const doingTasks = filteredAndSortedTasks.filter((t) => t.status === 'doing').length;
  const doneTasks = filteredAndSortedTasks.filter((t) => t.status === 'done').length;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <List className="h-6 w-6" />
            All Tasks
          </h1>
          <p className="text-muted-foreground mt-1">
            Showing {totalTasks} tasks &middot; {todoTasks} to do &middot; {doingTasks} in progress &middot; {doneTasks} done
          </p>
        </div>
        <Button onClick={() => onQuickAdd()} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Task
        </Button>
      </div>

      {/* Search bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search tasks..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Filters */}
      <TaskFiltersBar
        filters={filters}
        onFiltersChange={setFilters}
        sortConfig={sortConfig}
        onSortChange={setSortConfig}
      />

      {/* Task list */}
      {filteredAndSortedTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <List className="h-16 w-16 text-muted-foreground/30 mb-4" />
          <h2 className="text-lg font-medium">No tasks found</h2>
          <p className="text-muted-foreground mt-1 max-w-md">
            {searchQuery || filters.categories.length > 0 || filters.priorities.length > 0 || filters.statuses.length > 0
              ? 'Try adjusting your filters or search query.'
              : 'Create your first task to get started.'}
          </p>
          {!searchQuery && filters.categories.length === 0 && (
            <Button onClick={() => onQuickAdd()} className="mt-4 gap-2">
              <Plus className="h-4 w-4" />
              Add Task
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredAndSortedTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              showCategory
              onEdit={onEditTask}
            />
          ))}
        </div>
      )}
    </div>
  );
}
