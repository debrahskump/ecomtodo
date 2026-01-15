'use client';

import { useState, useEffect, useMemo } from 'react';
import { format, isPast } from 'date-fns';
import { Search, Calendar, ArrowRight } from 'lucide-react';
import { Task } from '@/types';
import { useApp } from '@/lib/context/AppContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface SearchModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectTask: (task: Task) => void;
}

export function SearchModal({ open, onOpenChange, onSelectTask }: SearchModalProps) {
  const { state } = useApp();
  const [search, setSearch] = useState('');

  // Reset search when modal opens
  useEffect(() => {
    if (open) {
      setSearch('');
    }
  }, [open]);

  // Filter tasks based on search
  const filteredTasks = useMemo(() => {
    if (!search.trim()) {
      // Show recent tasks when no search
      return state.tasks
        .filter((t) => t.status !== 'done')
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, 10);
    }

    const searchLower = search.toLowerCase();
    return state.tasks.filter(
      (task) =>
        task.title.toLowerCase().includes(searchLower) ||
        task.description?.toLowerCase().includes(searchLower)
    );
  }, [state.tasks, search]);

  // Group tasks by category
  const groupedTasks = useMemo(() => {
    const groups: Record<string, Task[]> = {};

    filteredTasks.forEach((task) => {
      if (!groups[task.categoryId]) {
        groups[task.categoryId] = [];
      }
      groups[task.categoryId].push(task);
    });

    return groups;
  }, [filteredTasks]);

  const getCategory = (categoryId: string) =>
    state.categories.find((c) => c.id === categoryId);

  const getPriority = (priorityId: string) =>
    state.priorities.find((p) => p.id === priorityId);

  const handleSelect = (task: Task) => {
    onSelectTask(task);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl p-0">
        <Command className="rounded-lg border-0">
          <div className="flex items-center border-b px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <CommandInput
              placeholder="Search tasks..."
              value={search}
              onValueChange={setSearch}
              className="border-0 focus:ring-0"
            />
          </div>
          <CommandList className="max-h-[400px]">
            <CommandEmpty>
              <div className="py-6 text-center text-sm text-muted-foreground">
                No tasks found
              </div>
            </CommandEmpty>

            {Object.entries(groupedTasks).map(([categoryId, tasks]) => {
              const category = getCategory(categoryId);
              if (!category) return null;

              return (
                <CommandGroup
                  key={categoryId}
                  heading={
                    <span className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      {category.name}
                    </span>
                  }
                >
                  {tasks.map((task) => {
                    const priority = getPriority(task.priority);
                    const isOverdue =
                      task.dueAt && isPast(new Date(task.dueAt)) && task.status !== 'done';

                    return (
                      <CommandItem
                        key={task.id}
                        value={`${task.title} ${task.description || ''}`}
                        onSelect={() => handleSelect(task)}
                        className="flex items-center justify-between py-3 cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div
                            className="w-1 h-8 rounded-full shrink-0"
                            style={{ backgroundColor: category.color }}
                          />
                          <div className="min-w-0 flex-1">
                            <p
                              className={cn(
                                'text-sm font-medium truncate',
                                task.status === 'done' && 'line-through text-muted-foreground'
                              )}
                            >
                              {task.title}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5">
                              {priority && (
                                <Badge
                                  variant="secondary"
                                  className="text-xs px-1.5 py-0"
                                  style={{
                                    backgroundColor: `${priority.color}20`,
                                    color: priority.color,
                                  }}
                                >
                                  {priority.label}
                                </Badge>
                              )}
                              {task.dueAt && (
                                <span
                                  className={cn(
                                    'flex items-center gap-1 text-xs',
                                    isOverdue
                                      ? 'text-destructive'
                                      : 'text-muted-foreground'
                                  )}
                                >
                                  <Calendar className="h-3 w-3" />
                                  {format(new Date(task.dueAt), 'MMM d')}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 ml-2" />
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              );
            })}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
