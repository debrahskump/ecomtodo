'use client';

import { useState, useEffect, useRef } from 'react';
import { format, addDays } from 'date-fns';
import { Calendar, Plus } from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';

interface QuickAddModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultCategoryId?: string;
}

export function QuickAddModal({
  open,
  onOpenChange,
  defaultCategoryId,
}: QuickAddModalProps) {
  const { state, addTask } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [priority, setPriority] = useState('');
  const [dueDate, setDueDate] = useState<Date | undefined>();

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      setTitle('');
      setCategoryId(defaultCategoryId || state.categories[0]?.id || '');
      setPriority(state.priorities[0]?.id || '');
      setDueDate(undefined);
      // Focus input after a short delay
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open, defaultCategoryId, state.categories, state.priorities]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !categoryId || !priority) return;

    addTask({
      title: title.trim(),
      categoryId,
      priority,
      status: 'todo',
      dueAt: dueDate?.toISOString(),
    });

    // Reset and close or continue adding
    setTitle('');
    setDueDate(undefined);
    inputRef.current?.focus();
  };

  const handleSubmitAndClose = () => {
    if (!title.trim() || !categoryId || !priority) return;

    addTask({
      title: title.trim(),
      categoryId,
      priority,
      status: 'todo',
      dueAt: dueDate?.toISOString(),
    });

    onOpenChange(false);
  };

  const setQuickDueDate = (days: number) => {
    setDueDate(addDays(new Date(), days));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Quick Add Task
          </DialogTitle>
          <DialogDescription>
            Add a new task quickly. Press Enter to add another, or Escape to close.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="quick-title" className="sr-only">
              Task Title
            </Label>
            <Input
              ref={inputRef}
              id="quick-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              className="text-base"
              autoComplete="off"
            />
          </div>

          {/* Category & Priority row */}
          <div className="flex gap-3">
            <div className="flex-1">
              <Label htmlFor="quick-category" className="sr-only">
                Category
              </Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger id="quick-category">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {state.categories
                    .sort((a, b) => a.order - b.order)
                    .map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3 w-3 rounded-full shrink-0"
                            style={{ backgroundColor: cat.color }}
                          />
                          <span className="truncate">{cat.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1">
              <Label htmlFor="quick-priority" className="sr-only">
                Priority
              </Label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger id="quick-priority">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  {state.priorities
                    .sort((a, b) => a.order - b.order)
                    .map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3 w-3 rounded-full shrink-0"
                            style={{ backgroundColor: p.color }}
                          />
                          <span>{p.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Due Date */}
          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">Due Date (optional)</Label>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant={dueDate && format(dueDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd') ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => setQuickDueDate(0)}
              >
                Today
              </Button>
              <Button
                type="button"
                variant={dueDate && format(dueDate, 'yyyy-MM-dd') === format(addDays(new Date(), 1), 'yyyy-MM-dd') ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => setQuickDueDate(1)}
              >
                Tomorrow
              </Button>
              <Button
                type="button"
                variant={dueDate && format(dueDate, 'yyyy-MM-dd') === format(addDays(new Date(), 7), 'yyyy-MM-dd') ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => setQuickDueDate(7)}
              >
                Next Week
              </Button>

              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className={cn(
                      'gap-2',
                      dueDate &&
                        ![0, 1, 7].some(
                          (d) =>
                            format(dueDate, 'yyyy-MM-dd') ===
                            format(addDays(new Date(), d), 'yyyy-MM-dd')
                        ) &&
                        'bg-secondary'
                    )}
                  >
                    <Calendar className="h-4 w-4" />
                    {dueDate &&
                    ![0, 1, 7].some(
                      (d) =>
                        format(dueDate, 'yyyy-MM-dd') ===
                        format(addDays(new Date(), d), 'yyyy-MM-dd')
                    )
                      ? format(dueDate, 'MMM d')
                      : 'Pick Date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={dueDate}
                    onSelect={setDueDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>

              {dueDate && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setDueDate(undefined)}
                >
                  Clear
                </Button>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!title.trim()}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Task
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={!title.trim()}
              onClick={handleSubmitAndClose}
            >
              Add & Close
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
