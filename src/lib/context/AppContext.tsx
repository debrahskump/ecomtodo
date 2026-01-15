'use client';

import React, { createContext, useContext, useReducer, useEffect, useCallback, ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { addDays, addWeeks, addMonths } from 'date-fns';
import { Task, Category, Priority, AppSettings, AppData, TaskStatus, RecurrenceRule } from '@/types';
import { loadAppData, saveAppData, clearAppData, importAppData, exportAppData } from '@/lib/storage';
import { generateSeedData } from '@/lib/constants/seed-data';
import { DEFAULT_CATEGORIES, DEFAULT_PRIORITIES, DEFAULT_SETTINGS } from '@/lib/constants/defaults';
import { CURRENT_VERSION } from '@/lib/storage/migrations';

// Action types
type Action =
  | { type: 'SET_DATA'; payload: AppData }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: { id: string; updates: Partial<Task> } }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'COMPLETE_TASK'; payload: string }
  | { type: 'ADD_CATEGORY'; payload: Category }
  | { type: 'UPDATE_CATEGORY'; payload: { id: string; updates: Partial<Category> } }
  | { type: 'DELETE_CATEGORY'; payload: { id: string; reassignTo?: string } }
  | { type: 'REORDER_CATEGORIES'; payload: Category[] }
  | { type: 'ADD_PRIORITY'; payload: Priority }
  | { type: 'UPDATE_PRIORITY'; payload: { id: string; updates: Partial<Priority> } }
  | { type: 'DELETE_PRIORITY'; payload: string }
  | { type: 'REORDER_PRIORITIES'; payload: Priority[] }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<AppSettings> }
  | { type: 'RESET_TO_DEFAULTS'; payload?: undefined };

interface State {
  tasks: Task[];
  categories: Category[];
  priorities: Priority[];
  settings: AppSettings;
  isLoading: boolean;
  isInitialized: boolean;
}

const initialState: State = {
  tasks: [],
  categories: DEFAULT_CATEGORIES,
  priorities: DEFAULT_PRIORITIES,
  settings: DEFAULT_SETTINGS,
  isLoading: true,
  isInitialized: false,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_DATA':
      return {
        ...state,
        tasks: action.payload.tasks,
        categories: action.payload.categories,
        priorities: action.payload.priorities,
        settings: action.payload.settings,
        isLoading: false,
        isInitialized: true,
      };

    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };

    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload.id
            ? { ...task, ...action.payload.updates, updatedAt: new Date().toISOString() }
            : task
        ),
      };

    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.payload),
      };

    case 'COMPLETE_TASK': {
      const task = state.tasks.find((t) => t.id === action.payload);
      if (!task) return state;

      const updatedTasks = state.tasks.map((t) =>
        t.id === action.payload
          ? {
              ...t,
              status: 'done' as TaskStatus,
              updatedAt: new Date().toISOString(),
              completedInstances: [
                ...(t.completedInstances || []),
                new Date().toISOString(),
              ],
            }
          : t
      );

      // Generate next occurrence for recurring tasks
      if (task.recurrence) {
        const nextTask = generateNextRecurrence(task);
        if (nextTask) {
          updatedTasks.push(nextTask);
        }
      }

      return { ...state, tasks: updatedTasks };
    }

    case 'ADD_CATEGORY':
      return { ...state, categories: [...state.categories, action.payload] };

    case 'UPDATE_CATEGORY':
      return {
        ...state,
        categories: state.categories.map((cat) =>
          cat.id === action.payload.id ? { ...cat, ...action.payload.updates } : cat
        ),
      };

    case 'DELETE_CATEGORY': {
      const { id, reassignTo } = action.payload;
      let updatedTasks = state.tasks;

      if (reassignTo) {
        // Reassign tasks to another category
        updatedTasks = state.tasks.map((task) =>
          task.categoryId === id ? { ...task, categoryId: reassignTo } : task
        );
      } else {
        // Delete tasks in this category
        updatedTasks = state.tasks.filter((task) => task.categoryId !== id);
      }

      return {
        ...state,
        tasks: updatedTasks,
        categories: state.categories.filter((cat) => cat.id !== id),
      };
    }

    case 'REORDER_CATEGORIES':
      return { ...state, categories: action.payload };

    case 'ADD_PRIORITY':
      return { ...state, priorities: [...state.priorities, action.payload] };

    case 'UPDATE_PRIORITY':
      return {
        ...state,
        priorities: state.priorities.map((p) =>
          p.id === action.payload.id ? { ...p, ...action.payload.updates } : p
        ),
      };

    case 'DELETE_PRIORITY': {
      // Reassign tasks with deleted priority to first available priority
      const remainingPriorities = state.priorities.filter((p) => p.id !== action.payload);
      const fallbackPriority = remainingPriorities[0]?.id || '';

      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.priority === action.payload ? { ...task, priority: fallbackPriority } : task
        ),
        priorities: remainingPriorities,
      };
    }

    case 'REORDER_PRIORITIES':
      return { ...state, priorities: action.payload };

    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } };

    case 'RESET_TO_DEFAULTS':
      return {
        ...initialState,
        isLoading: false,
        isInitialized: true,
      };

    default:
      return state;
  }
}

// Helper to generate next recurrence
function generateNextRecurrence(task: Task): Task | null {
  if (!task.recurrence || !task.dueAt) return null;

  const currentDue = new Date(task.dueAt);
  let nextDue: Date;

  switch (task.recurrence.type) {
    case 'daily':
      nextDue = addDays(currentDue, 1);
      break;
    case 'weekly':
      nextDue = addWeeks(currentDue, 1);
      break;
    case 'monthly':
      nextDue = addMonths(currentDue, 1);
      break;
    case 'custom':
      if (task.recurrence.interval && task.recurrence.unit) {
        nextDue =
          task.recurrence.unit === 'days'
            ? addDays(currentDue, task.recurrence.interval)
            : addWeeks(currentDue, task.recurrence.interval);
      } else {
        return null;
      }
      break;
    default:
      return null;
  }

  return {
    ...task,
    id: uuidv4(),
    status: 'todo',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    dueAt: nextDue.toISOString(),
    parentTaskId: task.id,
    completedInstances: [],
  };
}

// Context interface
interface AppContextType {
  state: State;

  // Task actions
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  completeTask: (id: string) => void;

  // Category actions
  addCategory: (category: Omit<Category, 'id' | 'order'>) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string, reassignTo?: string) => void;
  reorderCategories: (categories: Category[]) => void;

  // Priority actions
  addPriority: (priority: Omit<Priority, 'id' | 'order'>) => void;
  updatePriority: (id: string, updates: Partial<Priority>) => void;
  deletePriority: (id: string) => void;
  reorderPriorities: (priorities: Priority[]) => void;

  // Settings actions
  updateSettings: (updates: Partial<AppSettings>) => void;

  // Data management
  exportData: () => Promise<string>;
  importData: (jsonString: string) => Promise<void>;
  resetToDefaults: () => Promise<void>;
  loadSeedData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Persist state changes
  const persistState = useCallback(async () => {
    if (!state.isInitialized) return;

    const appData: AppData = {
      version: CURRENT_VERSION,
      tasks: state.tasks,
      categories: state.categories,
      priorities: state.priorities,
      settings: state.settings,
      lastUpdated: new Date().toISOString(),
    };

    await saveAppData(appData);
  }, [state]);

  // Load data on mount
  useEffect(() => {
    async function initialize() {
      const data = await loadAppData();

      if (data) {
        dispatch({ type: 'SET_DATA', payload: data });
      } else {
        // First time user - load seed data
        const seedData = generateSeedData();
        await saveAppData(seedData);
        dispatch({ type: 'SET_DATA', payload: seedData });
      }
    }

    initialize();
  }, []);

  // Save on state changes
  useEffect(() => {
    if (state.isInitialized) {
      persistState();
    }
  }, [state.tasks, state.categories, state.priorities, state.settings, persistState, state.isInitialized]);

  // Task actions
  const addTask = useCallback((taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const task: Task = {
      ...taskData,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_TASK', payload: task });
  }, []);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    dispatch({ type: 'UPDATE_TASK', payload: { id, updates } });
  }, []);

  const deleteTask = useCallback((id: string) => {
    dispatch({ type: 'DELETE_TASK', payload: id });
  }, []);

  const completeTask = useCallback((id: string) => {
    dispatch({ type: 'COMPLETE_TASK', payload: id });
  }, []);

  // Category actions
  const addCategory = useCallback((categoryData: Omit<Category, 'id' | 'order'>) => {
    const category: Category = {
      ...categoryData,
      id: uuidv4(),
      order: state.categories.length,
    };
    dispatch({ type: 'ADD_CATEGORY', payload: category });
  }, [state.categories.length]);

  const updateCategory = useCallback((id: string, updates: Partial<Category>) => {
    dispatch({ type: 'UPDATE_CATEGORY', payload: { id, updates } });
  }, []);

  const deleteCategory = useCallback((id: string, reassignTo?: string) => {
    dispatch({ type: 'DELETE_CATEGORY', payload: { id, reassignTo } });
  }, []);

  const reorderCategories = useCallback((categories: Category[]) => {
    dispatch({ type: 'REORDER_CATEGORIES', payload: categories });
  }, []);

  // Priority actions
  const addPriority = useCallback((priorityData: Omit<Priority, 'id' | 'order'>) => {
    const priority: Priority = {
      ...priorityData,
      id: uuidv4(),
      order: state.priorities.length,
    };
    dispatch({ type: 'ADD_PRIORITY', payload: priority });
  }, [state.priorities.length]);

  const updatePriority = useCallback((id: string, updates: Partial<Priority>) => {
    dispatch({ type: 'UPDATE_PRIORITY', payload: { id, updates } });
  }, []);

  const deletePriority = useCallback((id: string) => {
    dispatch({ type: 'DELETE_PRIORITY', payload: id });
  }, []);

  const reorderPriorities = useCallback((priorities: Priority[]) => {
    dispatch({ type: 'REORDER_PRIORITIES', payload: priorities });
  }, []);

  // Settings actions
  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: updates });
  }, []);

  // Data management
  const exportDataFn = useCallback(async () => {
    return exportAppData();
  }, []);

  const importDataFn = useCallback(async (jsonString: string) => {
    const data = await importAppData(jsonString);
    dispatch({ type: 'SET_DATA', payload: data });
  }, []);

  const resetToDefaults = useCallback(async () => {
    await clearAppData();
    const defaultData: AppData = {
      version: CURRENT_VERSION,
      tasks: [],
      categories: DEFAULT_CATEGORIES,
      priorities: DEFAULT_PRIORITIES,
      settings: DEFAULT_SETTINGS,
      lastUpdated: new Date().toISOString(),
    };
    await saveAppData(defaultData);
    dispatch({ type: 'SET_DATA', payload: defaultData });
  }, []);

  const loadSeedData = useCallback(async () => {
    const seedData = generateSeedData();
    await saveAppData(seedData);
    dispatch({ type: 'SET_DATA', payload: seedData });
  }, []);

  const value: AppContextType = {
    state,
    addTask,
    updateTask,
    deleteTask,
    completeTask,
    addCategory,
    updateCategory,
    deleteCategory,
    reorderCategories,
    addPriority,
    updatePriority,
    deletePriority,
    reorderPriorities,
    updateSettings,
    exportData: exportDataFn,
    importData: importDataFn,
    resetToDefaults,
    loadSeedData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
