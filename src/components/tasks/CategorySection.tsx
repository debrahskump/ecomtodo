'use client';

import { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp, Plus, SortAsc } from 'lucide-react';
import { Task, Category, SortOption } from '@/types';
import { useApp } from '@/lib/context/AppContext';
import { TaskCard } from './TaskCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';

interface CategorySectionProps {
  category: Category;
  tasks: Task[];
  onEditTask: (task: Task) => void;
  onQuickAdd: (categoryId: string) => void;
}

export function CategorySection({
  category,
  tasks,
  onEditTask,
  onQuickAdd,
}: CategorySectionProps) {
  const { state } = useApp();
  const [isOpen, setIsOpen] = useState(true);
  const [sortBy, setSortBy] = useState<SortOption>('priority');

  // Sort tasks
  const sortedTasks = useMemo(() => {
    const sorted = [...tasks];

    switch (sortBy) {
      case 'priority':
        sorted.sort((a, b) => {
          const priorityA = state.priorities.find((p) => p.id === a.priority)?.order ?? 999;
          const priorityB = state.priorities.find((p) => p.id === b.priority)?.order ?? 999;
          return priorityA - priorityB;
        });
        break;
      case 'dueDate':
        sorted.sort((a, b) => {
          if (!a.dueAt && !b.dueAt) return 0;
          if (!a.dueAt) return 1;
          if (!b.dueAt) return -1;
          return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
        });
        break;
      case 'createdAt':
        sorted.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
    }

    // Always put done tasks at the end
    sorted.sort((a, b) => {
      if (a.status === 'done' && b.status !== 'done') return 1;
      if (a.status !== 'done' && b.status === 'done') return -1;
      return 0;
    });

    return sorted;
  }, [tasks, sortBy, state.priorities]);

  const todoCount = tasks.filter((t) => t.status === 'todo').length;
  const doingCount = tasks.filter((t) => t.status === 'doing').length;
  const doneCount = tasks.filter((t) => t.status === 'done').length;

  const sortOptions: { value: SortOption; label: string }[] = [
    { value: 'priority', label: 'Priority' },
    { value: 'dueDate', label: 'Due Date' },
    { value: 'createdAt', label: 'Created Date' },
  ];

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="space-y-2">
      {/* Header */}
      <div
        className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
        style={{
          borderLeftWidth: '4px',
          borderLeftColor: category.color,
        }}
      >
        <CollapsibleTrigger asChild>
          <button className="flex items-center gap-3 flex-1 text-left">
            {isOpen ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            )}
            <div className="flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: category.color }}
              />
              <h3 className="font-semibold">{category.name}</h3>
            </div>
            <div className="flex items-center gap-1.5 ml-2">
              {todoCount > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {todoCount} to do
                </Badge>
              )}
              {doingCount > 0 && (
                <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700">
                  {doingCount} doing
                </Badge>
              )}
              {doneCount > 0 && (
                <Badge variant="outline" className="text-xs text-muted-foreground">
                  {doneCount} done
                </Badge>
              )}
            </div>
          </button>
        </CollapsibleTrigger>

        <div className="flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-1.5">
                <SortAsc className="h-4 w-4" />
                <span className="hidden sm:inline text-xs">
                  {sortOptions.find((o) => o.value === sortBy)?.label}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {sortOptions.map((option) => (
                <DropdownMenuItem
                  key={option.value}
                  onClick={() => setSortBy(option.value)}
                  className={cn(sortBy === option.value && 'bg-accent')}
                >
                  {option.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => onQuickAdd(category.id)}
            className="gap-1.5"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline text-xs">Add</span>
          </Button>
        </div>
      </div>

      {/* Task list */}
      <CollapsibleContent className="space-y-0">
        {sortedTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground border border-dashed rounded-lg mx-1">
            <p className="text-sm">No tasks in {category.name}</p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-2"
              onClick={() => onQuickAdd(category.id)}
            >
              <Plus className="h-4 w-4 mr-1" />
              Add your first task
            </Button>
          </div>
        ) : (
          <div className="space-y-1 pl-1">
            {sortedTasks.map((task) => (
              <TaskCard key={task.id} task={task} onEdit={onEditTask} />
            ))}
          </div>
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}
