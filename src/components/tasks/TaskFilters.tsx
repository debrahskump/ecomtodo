'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Filter, X, Calendar, SortAsc, SortDesc } from 'lucide-react';
import { TaskFilters, SortConfig, SortOption, TaskStatus } from '@/types';
import { useApp } from '@/lib/context/AppContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';

interface TaskFiltersBarProps {
  filters: TaskFilters;
  onFiltersChange: (filters: TaskFilters) => void;
  sortConfig: SortConfig;
  onSortChange: (config: SortConfig) => void;
}

export function TaskFiltersBar({
  filters,
  onFiltersChange,
  sortConfig,
  onSortChange,
}: TaskFiltersBarProps) {
  const { state } = useApp();
  const [datePopoverOpen, setDatePopoverOpen] = useState(false);

  const activeFilterCount =
    filters.categories.length +
    filters.priorities.length +
    filters.statuses.length +
    (filters.dateRange?.start || filters.dateRange?.end ? 1 : 0);

  const toggleCategory = (categoryId: string) => {
    const current = filters.categories;
    const updated = current.includes(categoryId)
      ? current.filter((id) => id !== categoryId)
      : [...current, categoryId];
    onFiltersChange({ ...filters, categories: updated });
  };

  const togglePriority = (priorityId: string) => {
    const current = filters.priorities;
    const updated = current.includes(priorityId)
      ? current.filter((id) => id !== priorityId)
      : [...current, priorityId];
    onFiltersChange({ ...filters, priorities: updated });
  };

  const toggleStatus = (status: TaskStatus) => {
    const current = filters.statuses;
    const updated = current.includes(status)
      ? current.filter((s) => s !== status)
      : [...current, status];
    onFiltersChange({ ...filters, statuses: updated });
  };

  const setDateRange = (start?: Date, end?: Date) => {
    onFiltersChange({
      ...filters,
      dateRange: {
        start: start?.toISOString(),
        end: end?.toISOString(),
      },
    });
  };

  const clearFilters = () => {
    onFiltersChange({
      categories: [],
      priorities: [],
      statuses: [],
      dateRange: undefined,
      searchQuery: '',
    });
  };

  const sortOptions: { value: SortOption; label: string }[] = [
    { value: 'priority', label: 'Priority' },
    { value: 'dueDate', label: 'Due Date' },
    { value: 'createdAt', label: 'Created' },
    { value: 'category', label: 'Category' },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2 py-3">
      {/* Filter Button */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Filter className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <Badge variant="secondary" className="ml-1 h-5 w-5 rounded-full p-0 text-xs">
                {activeFilterCount}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="start">
          <div className="space-y-4">
            {/* Categories */}
            <div>
              <Label className="text-sm font-medium">Categories</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {state.categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => toggleCategory(cat.id)}
                    className={cn(
                      'flex items-center gap-1.5 px-2 py-1 rounded-full border text-xs transition-colors',
                      filters.categories.includes(cat.id)
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'hover:bg-accent'
                    )}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <Separator />

            {/* Priorities */}
            <div>
              <Label className="text-sm font-medium">Priority</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {state.priorities.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => togglePriority(p.id)}
                    className={cn(
                      'flex items-center gap-1.5 px-2 py-1 rounded-full border text-xs transition-colors',
                      filters.priorities.includes(p.id)
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'hover:bg-accent'
                    )}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: p.color }}
                    />
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <Separator />

            {/* Status */}
            <div>
              <Label className="text-sm font-medium">Status</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {(['todo', 'doing', 'done'] as TaskStatus[]).map((status) => (
                  <button
                    key={status}
                    onClick={() => toggleStatus(status)}
                    className={cn(
                      'px-2 py-1 rounded-full border text-xs transition-colors capitalize',
                      filters.statuses.includes(status)
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'hover:bg-accent'
                    )}
                  >
                    {status === 'todo' ? 'To Do' : status === 'doing' ? 'Doing' : 'Done'}
                  </button>
                ))}
              </div>
            </div>

            <Separator />

            {/* Clear Filters */}
            {activeFilterCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="w-full"
              >
                <X className="h-4 w-4 mr-2" />
                Clear All Filters
              </Button>
            )}
          </div>
        </PopoverContent>
      </Popover>

      {/* Date Range */}
      <Popover open={datePopoverOpen} onOpenChange={setDatePopoverOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className={cn(
              'gap-2',
              (filters.dateRange?.start || filters.dateRange?.end) && 'bg-accent'
            )}
          >
            <Calendar className="h-4 w-4" />
            {filters.dateRange?.start || filters.dateRange?.end
              ? `${filters.dateRange.start ? format(new Date(filters.dateRange.start), 'MMM d') : '...'} - ${filters.dateRange.end ? format(new Date(filters.dateRange.end), 'MMM d') : '...'}`
              : 'Date Range'}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <CalendarComponent
            mode="range"
            selected={{
              from: filters.dateRange?.start ? new Date(filters.dateRange.start) : undefined,
              to: filters.dateRange?.end ? new Date(filters.dateRange.end) : undefined,
            }}
            onSelect={(range) => {
              setDateRange(range?.from, range?.to);
            }}
            numberOfMonths={2}
          />
          <div className="p-3 border-t flex justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDateRange(undefined, undefined)}
            >
              Clear
            </Button>
            <Button size="sm" onClick={() => setDatePopoverOpen(false)}>
              Apply
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      {/* Sort */}
      <div className="flex items-center gap-1 ml-auto">
        <Select
          value={sortConfig.field}
          onValueChange={(value: SortOption) =>
            onSortChange({ ...sortConfig, field: value })
          }
        >
          <SelectTrigger className="h-8 w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() =>
            onSortChange({
              ...sortConfig,
              direction: sortConfig.direction === 'asc' ? 'desc' : 'asc',
            })
          }
        >
          {sortConfig.direction === 'asc' ? (
            <SortAsc className="h-4 w-4" />
          ) : (
            <SortDesc className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Active filter badges */}
      {activeFilterCount > 0 && (
        <div className="w-full flex flex-wrap gap-1 mt-2">
          {filters.categories.map((catId) => {
            const cat = state.categories.find((c) => c.id === catId);
            return cat ? (
              <Badge
                key={catId}
                variant="secondary"
                className="gap-1 cursor-pointer hover:bg-destructive/20"
                onClick={() => toggleCategory(catId)}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
                {cat.name}
                <X className="h-3 w-3" />
              </Badge>
            ) : null;
          })}
          {filters.priorities.map((pId) => {
            const p = state.priorities.find((pr) => pr.id === pId);
            return p ? (
              <Badge
                key={pId}
                variant="secondary"
                className="gap-1 cursor-pointer hover:bg-destructive/20"
                onClick={() => togglePriority(pId)}
              >
                {p.label}
                <X className="h-3 w-3" />
              </Badge>
            ) : null;
          })}
          {filters.statuses.map((status) => (
            <Badge
              key={status}
              variant="secondary"
              className="gap-1 cursor-pointer hover:bg-destructive/20 capitalize"
              onClick={() => toggleStatus(status)}
            >
              {status === 'todo' ? 'To Do' : status}
              <X className="h-3 w-3" />
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
