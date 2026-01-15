'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { v4 as uuidv4 } from 'uuid';
import {
  Calendar,
  Clock,
  Repeat,
  Trash2,
  Plus,
  X,
  Bell,
} from 'lucide-react';
import { Task, TaskStatus, RecurrenceType, Reminder, CategorySpecificFields } from '@/types';
import { useApp } from '@/lib/context/AppContext';
import { getCategoryFieldConfig, CATEGORY_FIELD_CONFIGS } from '@/lib/constants/defaults';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';

interface TaskDrawerProps {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TaskDrawer({ task, open, onOpenChange }: TaskDrawerProps) {
  const { state, updateTask, deleteTask } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [priority, setPriority] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [dueDate, setDueDate] = useState<Date | undefined>();
  const [recurrenceType, setRecurrenceType] = useState<RecurrenceType | ''>('');
  const [recurrenceInterval, setRecurrenceInterval] = useState(1);
  const [recurrenceUnit, setRecurrenceUnit] = useState<'days' | 'weeks'>('days');
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [categoryFields, setCategoryFields] = useState<CategorySpecificFields>({});

  // Load task data when task changes
  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setCategoryId(task.categoryId);
      setPriority(task.priority);
      setStatus(task.status);
      setDueDate(task.dueAt ? new Date(task.dueAt) : undefined);
      setRecurrenceType(task.recurrence?.type || '');
      setRecurrenceInterval(task.recurrence?.interval || 1);
      setRecurrenceUnit(task.recurrence?.unit || 'days');
      setReminders(task.reminders || []);
      setCategoryFields(task.categoryFields || {});
    }
  }, [task]);

  const category = state.categories.find((c) => c.id === categoryId);
  const fieldConfig = getCategoryFieldConfig(categoryId);
  const enabledFields = category?.enabledFields || [];

  const handleSave = () => {
    if (!task || !title.trim()) return;

    const updates: Partial<Task> = {
      title: title.trim(),
      description: description.trim() || undefined,
      categoryId,
      priority,
      status,
      dueAt: dueDate?.toISOString(),
      recurrence: recurrenceType
        ? {
            type: recurrenceType,
            ...(recurrenceType === 'custom' && {
              interval: recurrenceInterval,
              unit: recurrenceUnit,
            }),
          }
        : undefined,
      reminders: reminders.length > 0 ? reminders : undefined,
      categoryFields: Object.keys(categoryFields).length > 0 ? categoryFields : undefined,
    };

    updateTask(task.id, updates);
    onOpenChange(false);
  };

  const handleDelete = () => {
    if (!task) return;
    deleteTask(task.id);
    onOpenChange(false);
  };

  const addReminder = () => {
    const newReminder: Reminder = {
      id: uuidv4(),
      time: dueDate
        ? new Date(dueDate.getTime() - 30 * 60000).toISOString()
        : new Date().toISOString(),
      enabled: true,
    };
    setReminders([...reminders, newReminder]);
  };

  const updateReminder = (id: string, updates: Partial<Reminder>) => {
    setReminders(reminders.map((r) => (r.id === id ? { ...r, ...updates } : r)));
  };

  const removeReminder = (id: string) => {
    setReminders(reminders.filter((r) => r.id !== id));
  };

  const updateCategoryField = (key: string, value: unknown) => {
    setCategoryFields({ ...categoryFields, [key]: value });
  };

  if (!task) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Edit Task</SheetTitle>
          <SheetDescription>
            Make changes to your task. Click save when you&apos;re done.
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-12rem)] mt-6 pr-4">
          <div className="space-y-6">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Task title..."
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add more details..."
                rows={3}
              />
            </div>

            {/* Category & Priority */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {state.categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: cat.color }}
                          />
                          {cat.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {state.priorities.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: p.color }}
                          />
                          {p.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v: TaskStatus) => setStatus(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todo">To Do</SelectItem>
                  <SelectItem value="doing">Doing</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Due Date */}
            <div className="space-y-2">
              <Label>Due Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !dueDate && 'text-muted-foreground'
                    )}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    {dueDate ? format(dueDate, 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={dueDate}
                    onSelect={setDueDate}
                    initialFocus
                  />
                  {dueDate && (
                    <div className="p-3 border-t">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDueDate(undefined)}
                      >
                        Clear date
                      </Button>
                    </div>
                  )}
                </PopoverContent>
              </Popover>
            </div>

            {/* Recurrence */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Repeat className="h-4 w-4" />
                Recurring Task
              </Label>
              <Select
                value={recurrenceType}
                onValueChange={(v) => setRecurrenceType(v as RecurrenceType | '')}
              >
                <SelectTrigger>
                  <SelectValue placeholder="No recurrence" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">No recurrence</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>

              {recurrenceType === 'custom' && (
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-sm">Every</span>
                  <Input
                    type="number"
                    min={1}
                    value={recurrenceInterval}
                    onChange={(e) => setRecurrenceInterval(parseInt(e.target.value) || 1)}
                    className="w-20"
                  />
                  <Select
                    value={recurrenceUnit}
                    onValueChange={(v: 'days' | 'weeks') => setRecurrenceUnit(v)}
                  >
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="days">days</SelectItem>
                      <SelectItem value="weeks">weeks</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {/* Reminders */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  Reminders
                </Label>
                <Button variant="ghost" size="sm" onClick={addReminder}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </Button>
              </div>

              {reminders.length === 0 ? (
                <p className="text-sm text-muted-foreground">No reminders set</p>
              ) : (
                <div className="space-y-2">
                  {reminders.map((reminder) => (
                    <div
                      key={reminder.id}
                      className="flex items-center gap-2 p-2 rounded border"
                    >
                      <Switch
                        checked={reminder.enabled}
                        onCheckedChange={(enabled) =>
                          updateReminder(reminder.id, { enabled })
                        }
                      />
                      <Input
                        type="datetime-local"
                        value={reminder.time.slice(0, 16)}
                        onChange={(e) =>
                          updateReminder(reminder.id, {
                            time: new Date(e.target.value).toISOString(),
                          })
                        }
                        className="flex-1"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeReminder(reminder.id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Category-specific fields */}
            {fieldConfig.length > 0 && enabledFields.length > 0 && (
              <>
                <Separator />
                <div className="space-y-4">
                  <Label className="text-base font-medium">
                    {category?.name} Details
                  </Label>
                  {fieldConfig
                    .filter((field) => enabledFields.includes(field.key))
                    .map((field) => (
                      <div key={field.key} className="space-y-2">
                        <Label htmlFor={field.key}>{field.label}</Label>
                        {field.type === 'text' && (
                          <Input
                            id={field.key}
                            value={(categoryFields as Record<string, string>)[field.key] || ''}
                            onChange={(e) => updateCategoryField(field.key, e.target.value)}
                            placeholder={field.placeholder}
                          />
                        )}
                        {field.type === 'number' && (
                          <Input
                            id={field.key}
                            type="number"
                            value={(categoryFields as Record<string, number>)[field.key] || ''}
                            onChange={(e) =>
                              updateCategoryField(field.key, parseFloat(e.target.value) || 0)
                            }
                            placeholder={field.placeholder}
                          />
                        )}
                        {field.type === 'url' && (
                          <Input
                            id={field.key}
                            type="url"
                            value={(categoryFields as Record<string, string>)[field.key] || ''}
                            onChange={(e) => updateCategoryField(field.key, e.target.value)}
                            placeholder={field.placeholder}
                          />
                        )}
                        {field.type === 'textarea' && (
                          <Textarea
                            id={field.key}
                            value={(categoryFields as Record<string, string>)[field.key] || ''}
                            onChange={(e) => updateCategoryField(field.key, e.target.value)}
                            placeholder={field.placeholder}
                            rows={2}
                          />
                        )}
                        {field.type === 'date' && (
                          <Input
                            id={field.key}
                            type="date"
                            value={(categoryFields as Record<string, string>)[field.key]?.split('T')[0] || ''}
                            onChange={(e) =>
                              updateCategoryField(
                                field.key,
                                e.target.value ? new Date(e.target.value).toISOString() : ''
                              )
                            }
                          />
                        )}
                        {field.type === 'select' && field.options && (
                          <Select
                            value={(categoryFields as Record<string, string>)[field.key] || ''}
                            onValueChange={(v) => updateCategoryField(field.key, v)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select..." />
                            </SelectTrigger>
                            <SelectContent>
                              {field.options.map((opt) => (
                                <SelectItem key={opt} value={opt}>
                                  {opt}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                    ))}
                </div>
              </>
            )}
          </div>
        </ScrollArea>

        <SheetFooter className="mt-6 gap-2">
          <Button variant="destructive" onClick={handleDelete} className="mr-auto">
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
