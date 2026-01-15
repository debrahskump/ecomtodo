'use client';

import { useState, useRef } from 'react';
import {
  Settings,
  Palette,
  ListTodo,
  Bell,
  Download,
  Upload,
  RotateCcw,
  Plus,
  Trash2,
  GripVertical,
  Check,
  X,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '@/lib/context/AppContext';
import {
  CATEGORY_COLOR_PALETTE,
  PRIORITY_COLOR_PALETTE,
  CATEGORY_FIELD_CONFIGS,
} from '@/lib/constants/defaults';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Category, Priority } from '@/types';

export default function SettingsPage() {
  const {
    state,
    addCategory,
    updateCategory,
    deleteCategory,
    reorderCategories,
    addPriority,
    updatePriority,
    deletePriority,
    reorderPriorities,
    updateSettings,
    exportData,
    importData,
    resetToDefaults,
    loadSeedData,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);

  // New category form
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryColor, setNewCategoryColor] = useState(CATEGORY_COLOR_PALETTE[0]);
  const [showNewCategoryDialog, setShowNewCategoryDialog] = useState(false);

  // New priority form
  const [newPriorityLabel, setNewPriorityLabel] = useState('');
  const [newPriorityColor, setNewPriorityColor] = useState(PRIORITY_COLOR_PALETTE[0]);
  const [showNewPriorityDialog, setShowNewPriorityDialog] = useState(false);

  // Delete category with reassignment
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  const [reassignCategoryId, setReassignCategoryId] = useState<string>('');

  // Editing states
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingPriorityId, setEditingPriorityId] = useState<string | null>(null);

  // Handlers
  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return;
    addCategory({
      name: newCategoryName.trim(),
      color: newCategoryColor,
      enabledFields: [],
    });
    setNewCategoryName('');
    setNewCategoryColor(CATEGORY_COLOR_PALETTE[0]);
    setShowNewCategoryDialog(false);
  };

  const handleAddPriority = () => {
    if (!newPriorityLabel.trim()) return;
    addPriority({
      label: newPriorityLabel.trim(),
      color: newPriorityColor,
    });
    setNewPriorityLabel('');
    setNewPriorityColor(PRIORITY_COLOR_PALETTE[0]);
    setShowNewPriorityDialog(false);
  };

  const handleDeleteCategory = () => {
    if (!categoryToDelete) return;

    const tasksInCategory = state.tasks.filter(
      (t) => t.categoryId === categoryToDelete.id
    ).length;

    if (tasksInCategory > 0 && reassignCategoryId) {
      deleteCategory(categoryToDelete.id, reassignCategoryId);
    } else {
      deleteCategory(categoryToDelete.id);
    }

    setCategoryToDelete(null);
    setReassignCategoryId('');
  };

  const handleExport = async () => {
    const data = await exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ecomtodo-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      await importData(text);
      setImportError(null);
    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'Failed to import data');
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const toggleCategoryField = (categoryId: string, fieldKey: string) => {
    const category = state.categories.find((c) => c.id === categoryId);
    if (!category) return;

    const enabledFields = category.enabledFields || [];
    const updated = enabledFields.includes(fieldKey)
      ? enabledFields.filter((f) => f !== fieldKey)
      : [...enabledFields, fieldKey];

    updateCategory(categoryId, { enabledFields: updated });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Settings className="h-6 w-6" />
          Settings
        </h1>
        <p className="text-muted-foreground mt-1">
          Customize your task manager to fit your workflow.
        </p>
      </div>

      <Tabs defaultValue="categories" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="priorities">Priorities</TabsTrigger>
          <TabsTrigger value="reminders">Reminders</TabsTrigger>
          <TabsTrigger value="data">Data</TabsTrigger>
        </TabsList>

        {/* Categories Tab */}
        <TabsContent value="categories" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Categories
              </h2>
              <p className="text-sm text-muted-foreground">
                Organize tasks by category. Drag to reorder.
              </p>
            </div>
            <Dialog open={showNewCategoryDialog} onOpenChange={setShowNewCategoryDialog}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Category
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Category</DialogTitle>
                  <DialogDescription>
                    Create a new category to organize your tasks.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="cat-name">Name</Label>
                    <Input
                      id="cat-name"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="e.g., Marketing"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Color</Label>
                    <div className="flex flex-wrap gap-2">
                      {CATEGORY_COLOR_PALETTE.map((color) => (
                        <button
                          key={color}
                          onClick={() => setNewCategoryColor(color)}
                          className={cn(
                            'h-8 w-8 rounded-full border-2 transition-transform hover:scale-110',
                            newCategoryColor === color
                              ? 'border-foreground scale-110'
                              : 'border-transparent'
                          )}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowNewCategoryDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddCategory} disabled={!newCategoryName.trim()}>
                    Add Category
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-2">
            {state.categories
              .sort((a, b) => a.order - b.order)
              .map((category) => (
                <CategoryRow
                  key={category.id}
                  category={category}
                  isEditing={editingCategoryId === category.id}
                  onEdit={() => setEditingCategoryId(category.id)}
                  onSave={(updates) => {
                    updateCategory(category.id, updates);
                    setEditingCategoryId(null);
                  }}
                  onCancel={() => setEditingCategoryId(null)}
                  onDelete={() => setCategoryToDelete(category)}
                  taskCount={state.tasks.filter((t) => t.categoryId === category.id).length}
                  fieldConfig={CATEGORY_FIELD_CONFIGS[category.id] || []}
                  onToggleField={(fieldKey) => toggleCategoryField(category.id, fieldKey)}
                />
              ))}
          </div>

          {/* Delete Category Dialog */}
          <AlertDialog
            open={!!categoryToDelete}
            onOpenChange={(open) => !open && setCategoryToDelete(null)}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Category</AlertDialogTitle>
                <AlertDialogDescription>
                  {categoryToDelete && (
                    <>
                      Are you sure you want to delete &quot;{categoryToDelete.name}&quot;?
                      {state.tasks.filter((t) => t.categoryId === categoryToDelete.id).length > 0 && (
                        <div className="mt-4">
                          <p className="font-medium text-foreground">
                            This category has{' '}
                            {state.tasks.filter((t) => t.categoryId === categoryToDelete.id).length}{' '}
                            tasks.
                          </p>
                          <div className="mt-2">
                            <Label>Move tasks to:</Label>
                            <Select
                              value={reassignCategoryId}
                              onValueChange={setReassignCategoryId}
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue placeholder="Select category..." />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="">Delete tasks</SelectItem>
                                {state.categories
                                  .filter((c) => c.id !== categoryToDelete.id)
                                  .map((c) => (
                                    <SelectItem key={c.id} value={c.id}>
                                      {c.name}
                                    </SelectItem>
                                  ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteCategory}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </TabsContent>

        {/* Priorities Tab */}
        <TabsContent value="priorities" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <ListTodo className="h-5 w-5" />
                Priorities
              </h2>
              <p className="text-sm text-muted-foreground">
                Customize priority levels and their colors.
              </p>
            </div>
            <Dialog open={showNewPriorityDialog} onOpenChange={setShowNewPriorityDialog}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Priority
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Priority</DialogTitle>
                  <DialogDescription>
                    Create a new priority level for your tasks.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="priority-label">Label</Label>
                    <Input
                      id="priority-label"
                      value={newPriorityLabel}
                      onChange={(e) => setNewPriorityLabel(e.target.value)}
                      placeholder="e.g., Urgent"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Color</Label>
                    <div className="flex flex-wrap gap-2">
                      {PRIORITY_COLOR_PALETTE.map((color) => (
                        <button
                          key={color}
                          onClick={() => setNewPriorityColor(color)}
                          className={cn(
                            'h-8 w-8 rounded-full border-2 transition-transform hover:scale-110',
                            newPriorityColor === color
                              ? 'border-foreground scale-110'
                              : 'border-transparent'
                          )}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowNewPriorityDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddPriority} disabled={!newPriorityLabel.trim()}>
                    Add Priority
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-2">
            {state.priorities
              .sort((a, b) => a.order - b.order)
              .map((priority) => (
                <PriorityRow
                  key={priority.id}
                  priority={priority}
                  isEditing={editingPriorityId === priority.id}
                  onEdit={() => setEditingPriorityId(priority.id)}
                  onSave={(updates) => {
                    updatePriority(priority.id, updates);
                    setEditingPriorityId(null);
                  }}
                  onCancel={() => setEditingPriorityId(null)}
                  onDelete={() => deletePriority(priority.id)}
                  canDelete={state.priorities.length > 1}
                />
              ))}
          </div>
        </TabsContent>

        {/* Reminders Tab */}
        <TabsContent value="reminders" className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Reminder Settings
            </h2>
            <p className="text-sm text-muted-foreground">
              Configure how and when you receive reminders.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="lead-time">Default Reminder Lead Time</Label>
              <Select
                value={state.settings.defaultReminderLeadTime.toString()}
                onValueChange={(value) =>
                  updateSettings({ defaultReminderLeadTime: parseInt(value) })
                }
              >
                <SelectTrigger id="lead-time">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 minutes before</SelectItem>
                  <SelectItem value="15">15 minutes before</SelectItem>
                  <SelectItem value="30">30 minutes before</SelectItem>
                  <SelectItem value="60">1 hour before</SelectItem>
                  <SelectItem value="1440">1 day before</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Tasks due within this time will appear in the reminder center.
              </p>
            </div>

            <Separator />

            <div className="rounded-lg border p-4 bg-muted/30">
              <h3 className="font-medium mb-2">Browser Notifications</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Browser notifications work when the app is open in a tab. For best results,
                keep the app open in a pinned tab.
              </p>
              <p className="text-xs text-muted-foreground">
                Note: Notifications only work while the browser is open and the page is loaded.
                This app does not have background notification capabilities.
              </p>
            </div>
          </div>
        </TabsContent>

        {/* Data Tab */}
        <TabsContent value="data" className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Download className="h-5 w-5" />
              Data Management
            </h2>
            <p className="text-sm text-muted-foreground">
              Export, import, or reset your data.
            </p>
          </div>

          <div className="space-y-4">
            {/* Export */}
            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div>
                <h3 className="font-medium">Export Data</h3>
                <p className="text-sm text-muted-foreground">
                  Download all your tasks, categories, and settings as JSON.
                </p>
              </div>
              <Button onClick={handleExport} variant="outline" className="gap-2">
                <Download className="h-4 w-4" />
                Export
              </Button>
            </div>

            {/* Import */}
            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div>
                <h3 className="font-medium">Import Data</h3>
                <p className="text-sm text-muted-foreground">
                  Restore from a previously exported backup file.
                </p>
                {importError && (
                  <p className="text-sm text-destructive mt-1">{importError}</p>
                )}
              </div>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="hidden"
                />
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                  className="gap-2"
                >
                  <Upload className="h-4 w-4" />
                  Import
                </Button>
              </div>
            </div>

            <Separator />

            {/* Load Sample Data */}
            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div>
                <h3 className="font-medium">Load Sample Data</h3>
                <p className="text-sm text-muted-foreground">
                  Load example tasks to see how the app works.
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline">Load Samples</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Load Sample Data?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will replace all your current data with sample tasks, categories,
                      and priorities. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={loadSeedData}>
                      Load Samples
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>

            {/* Reset */}
            <div className="flex items-center justify-between p-4 rounded-lg border border-destructive/50">
              <div>
                <h3 className="font-medium text-destructive">Reset to Defaults</h3>
                <p className="text-sm text-muted-foreground">
                  Delete all tasks and restore default categories and priorities.
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="gap-2">
                    <RotateCcw className="h-4 w-4" />
                    Reset
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Reset Everything?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will delete all your tasks, categories, and priorities and restore
                      the app to its default state. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={resetToDefaults}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Reset Everything
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Category Row Component
interface CategoryRowProps {
  category: Category;
  isEditing: boolean;
  onEdit: () => void;
  onSave: (updates: Partial<Category>) => void;
  onCancel: () => void;
  onDelete: () => void;
  taskCount: number;
  fieldConfig: { key: string; label: string }[];
  onToggleField: (fieldKey: string) => void;
}

function CategoryRow({
  category,
  isEditing,
  onEdit,
  onSave,
  onCancel,
  onDelete,
  taskCount,
  fieldConfig,
  onToggleField,
}: CategoryRowProps) {
  const [name, setName] = useState(category.name);
  const [color, setColor] = useState(category.color);
  const [showFields, setShowFields] = useState(false);

  const enabledFields = category.enabledFields || [];

  if (isEditing) {
    return (
      <div className="flex items-center gap-3 p-3 rounded-lg border bg-card">
        <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1"
          autoFocus
        />
        <div className="flex gap-1">
          {CATEGORY_COLOR_PALETTE.slice(0, 7).map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={cn(
                'h-6 w-6 rounded-full border-2 transition-transform hover:scale-110',
                color === c ? 'border-foreground' : 'border-transparent'
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
        <Button size="icon" variant="ghost" onClick={() => onSave({ name, color })}>
          <Check className="h-4 w-4" />
        </Button>
        <Button size="icon" variant="ghost" onClick={onCancel}>
          <X className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <Collapsible open={showFields} onOpenChange={setShowFields}>
      <div className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
        <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
        <span
          className="h-4 w-4 rounded-full shrink-0"
          style={{ backgroundColor: category.color }}
        />
        <span className="flex-1 font-medium">{category.name}</span>
        <Badge variant="outline" className="text-xs">
          {taskCount} tasks
        </Badge>
        {fieldConfig.length > 0 && (
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-1">
              Fields
              <ChevronDown
                className={cn('h-4 w-4 transition-transform', showFields && 'rotate-180')}
              />
            </Button>
          </CollapsibleTrigger>
        )}
        <Button size="icon" variant="ghost" onClick={onEdit}>
          <Settings className="h-4 w-4" />
        </Button>
        <Button size="icon" variant="ghost" onClick={onDelete}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      {fieldConfig.length > 0 && (
        <CollapsibleContent>
          <div className="ml-10 mt-2 p-3 rounded-lg border bg-muted/30 space-y-2">
            <p className="text-xs text-muted-foreground mb-2">
              Enable category-specific fields for tasks in this category:
            </p>
            <div className="grid grid-cols-2 gap-2">
              {fieldConfig.map((field) => (
                <div key={field.key} className="flex items-center gap-2">
                  <Switch
                    checked={enabledFields.includes(field.key)}
                    onCheckedChange={() => onToggleField(field.key)}
                  />
                  <Label className="text-sm">{field.label}</Label>
                </div>
              ))}
            </div>
          </div>
        </CollapsibleContent>
      )}
    </Collapsible>
  );
}

// Priority Row Component
interface PriorityRowProps {
  priority: Priority;
  isEditing: boolean;
  onEdit: () => void;
  onSave: (updates: Partial<Priority>) => void;
  onCancel: () => void;
  onDelete: () => void;
  canDelete: boolean;
}

function PriorityRow({
  priority,
  isEditing,
  onEdit,
  onSave,
  onCancel,
  onDelete,
  canDelete,
}: PriorityRowProps) {
  const [label, setLabel] = useState(priority.label);
  const [color, setColor] = useState(priority.color);

  if (isEditing) {
    return (
      <div className="flex items-center gap-3 p-3 rounded-lg border bg-card">
        <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
        <Input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="flex-1"
          autoFocus
        />
        <div className="flex gap-1">
          {PRIORITY_COLOR_PALETTE.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={cn(
                'h-6 w-6 rounded-full border-2 transition-transform hover:scale-110',
                color === c ? 'border-foreground' : 'border-transparent'
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
        <Button size="icon" variant="ghost" onClick={() => onSave({ label, color })}>
          <Check className="h-4 w-4" />
        </Button>
        <Button size="icon" variant="ghost" onClick={onCancel}>
          <X className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
      <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
      <span
        className="h-4 w-4 rounded-full shrink-0"
        style={{ backgroundColor: priority.color }}
      />
      <span className="flex-1 font-medium">{priority.label}</span>
      <Button size="icon" variant="ghost" onClick={onEdit}>
        <Settings className="h-4 w-4" />
      </Button>
      {canDelete && (
        <Button size="icon" variant="ghost" onClick={onDelete}>
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
