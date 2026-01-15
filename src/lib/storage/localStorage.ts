import { AppData } from '@/types';
import { StorageAdapter } from './index';

const STORAGE_KEY = 'ecom-todo-data';

/**
 * localStorage implementation of StorageAdapter
 */
export const localStorageAdapter: StorageAdapter = {
  async load(): Promise<AppData | null> {
    if (typeof window === 'undefined') {
      return null;
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }

      const data = JSON.parse(raw);
      return data as AppData;
    } catch (error) {
      console.error('Failed to load data from localStorage:', error);
      return null;
    }
  },

  async save(data: AppData): Promise<void> {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      const serialized = JSON.stringify(data);
      localStorage.setItem(STORAGE_KEY, serialized);
    } catch (error) {
      console.error('Failed to save data to localStorage:', error);
      throw new Error('Failed to save data');
    }
  },

  async clear(): Promise<void> {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear localStorage:', error);
      throw new Error('Failed to clear data');
    }
  },

  async export(): Promise<string> {
    if (typeof window === 'undefined') {
      return '';
    }

    const raw = localStorage.getItem(STORAGE_KEY);
    return raw || '';
  },

  async import(jsonString: string): Promise<void> {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      // Validate it's valid JSON
      JSON.parse(jsonString);
      localStorage.setItem(STORAGE_KEY, jsonString);
    } catch (error) {
      console.error('Failed to import data:', error);
      throw new Error('Invalid JSON data');
    }
  },
};
