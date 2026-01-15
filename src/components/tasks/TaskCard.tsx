'use client';

import { useState } from 'react';
import { format, isPast, isToday, isTomorrow } from 'date-fns';
import {
  Calendar,
  ChevronRight,
  Clock,
  MoreHorizontal,
  Repeat,
  Trash2,
  Edit,
} from 'lucide-react';
import { Task, TaskStatus } from '@/types';
import { useApp } from '@/lib/context/AppContext';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
  showCategory?: boolean;
  onEdit: (task: Task) => void;
}

export function TaskCard({ task, showCategory = false, onEdit }: TaskCardProps) {
  const { state, updateTask, deleteTask, completeTask } = useApp();
  const [isHovered, setIsHovered] = useState(false);

  const category = state.categories.find((c) => c.id === task.categoryId);
  const priority = state.priorities.find((p) => p.id === task.priority);

  const isOverdue = task.dueAt && isPast(new Date(task.dueAt)) && task.status !== 'done';
  const isDueToday = task.dueAt && isToday(new Date(task.dueAt));
  const isDueTomorrow = task.dueAt && isTomorrow(new Date(task.dueAt));

  const handleStatusChange = (checked: boolean) => {
    if (checked) {
      completeTask(task.id);
    } else {
      updateTask(task.id, { status: 'todo' });
    }
  };

  const handleStatusSelect = (status: TaskStatus) => {
    if (status === 'done') {
      completeTask(task.id);
    } else {
      updateTask(task.id, { status });
    }
  };

  const handlePriorityChange = (priorityId: string) => {
    updateTask(task.id, { priority: priorityId });
  };

  const formatDueDate = (dueAt: string) => {
    const date = new Date(dueAt);
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    return format(date, 'MMM d');
  };

  return (
    <div
      className={cn(
        'group flex items-start gap-3 rounded-lg border p-3 transition-all',
        'hover:shadow-sm hover:border-primary/20',
        task.status === 'done' && 'opacity-60 bg-muted/30'
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Checkbox */}
      <Checkbox
        checked={task.status === 'done'}
        onCheckedChange={handleStatusChange}
        className="mt-0.5"
      />

      {/* Category color indicator */}
      {showCategory && category && (
        <div
          className="w-1 h-full min-h-[2.5rem] rounded-full shrink-0"
          style={{ backgroundColor: category.color }}
        />
      )}

      {/* Main content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p
              className={cn(
                'text-sm font-medium leading-tight',
                task.status === 'done' && 'line-through text-muted-foreground'
              )}
            >
              {task.title}
            </p>

            {/* Meta info row */}
            <div className="flex flex-wrap items-center gap-2 mt-1.5">
              {/* Category badge */}
              {showCategory && category && (
                <Badge
                  variant="outline"
                  className="text-xs px-1.5 py-0"
                  style={{
                    borderColor: category.color,
                    color: category.color,
                  }}
                >
                  {category.name}
                </Badge>
              )}

              {/* Priority badge */}
              {priority && (
                <Badge
                  variant="secondary"
                  className="text-xs px-1.5 py-0"
                  style={{ backgroundColor: `${priority.color}20`, color: priority.color }}
                >
                  {priority.label}
                </Badge>
              )}

              {/* Status badge for non-done tasks */}
              {task.status === 'doing' && (
                <Badge variant="secondary" className="text-xs px-1.5 py-0 bg-blue-100 text-blue-700">
                  In Progress
                </Badge>
              )}

              {/* Due date */}
              {task.dueAt && (
                <span
                  className={cn(
                    'flex items-center gap-1 text-xs',
                    isOverdue && 'text-destructive font-medium',
                    isDueToday && !isOverdue && 'text-amber-600',
                    isDueTomorrow && 'text-blue-600',
                    !isOverdue && !isDueToday && !isDueTomorrow && 'text-muted-foreground'
                  )}
                >
                  <Calendar className="h-3 w-3" />
                  {formatDueDate(task.dueAt)}
                </span>
              )}

              {/* Recurrence indicator */}
              {task.recurrence && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Repeat className="h-3 w-3" />
                  {task.recurrence.type}
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div
            className={cn(
              'flex items-center gap-1 transition-opacity',
              !isHovered && 'opacity-0'
            )}
          >
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onEdit(task)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => onEdit(task)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Task
                </DropdownMenuItem>

                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <Clock className="h-4 w-4 mr-2" />
                    Set Status
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    <DropdownMenuItem onClick={() => handleStatusSelect('todo')}>
                      To Do
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleStatusSelect('doing')}>
                      Doing
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleStatusSelect('done')}>
                      Done
                    </DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <span
                      className="h-3 w-3 rounded-full mr-2"
                      style={{ backgroundColor: priority?.color || '#64748b' }}
                    />
                    Set Priority
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    {state.priorities.map((p) => (
                      <DropdownMenuItem
                        key={p.id}
                        onClick={() => handlePriorityChange(p.id)}
                      >
                        <span
                          className="h-3 w-3 rounded-full mr-2"
                          style={{ backgroundColor: p.color }}
                        />
                        {p.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() => deleteTask(task.id)}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Task
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
}

// Compact inline edit version for quick actions
interface TaskInlineEditProps {
  task: Task;
}

export function TaskInlineEdit({ task }: TaskInlineEditProps) {
  const { state, updateTask } = useApp();

  return (
    <div className="flex items-center gap-2">
      <Select
        value={task.status}
        onValueChange={(value: TaskStatus) => updateTask(task.id, { status: value })}
      >
        <SelectTrigger className="h-7 w-24 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todo">To Do</SelectItem>
          <SelectItem value="doing">Doing</SelectItem>
          <SelectItem value="done">Done</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={task.priority}
        onValueChange={(value) => updateTask(task.id, { priority: value })}
      >
        <SelectTrigger className="h-7 w-24 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {state.priorities.map((p) => (
            <SelectItem key={p.id} value={p.id}>
              <div className="flex items-center gap-2">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: p.color }}
                />
                {p.label}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
