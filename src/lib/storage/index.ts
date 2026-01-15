import { AppData } from '@/types';
import { AppDataSchema } from '@/lib/schemas/settings';
import { migrateData, needsMigration, CURRENT_VERSION } from './migrations';
import { localStorageAdapter } from './localStorage';

/**
 * Storage adapter interface - implement this for different storage backends
 * (e.g., IndexedDB, cloud sync, etc.)
 */
export interface StorageAdapter {
  load(): Promise<AppData | null>;
  save(data: AppData): Promise<void>;
  clear(): Promise<void>;
  export(): Promise<string>;
  import(jsonString: string): Promise<void>;
}

// Current active storage adapter
let activeAdapter: StorageAdapter = localStorageAdapter;

/**
 * Set the active storage adapter
 * Useful for testing or switching to different backends
 */
export function setStorageAdapter(adapter: StorageAdapter): void {
  activeAdapter = adapter;
}

/**
 * Get the current storage adapter
 */
export function getStorageAdapter(): StorageAdapter {
  return activeAdapter;
}

/**
 * Load app data from storage with validation and migration
 */
export async function loadAppData(): Promise<AppData | null> {
  try {
    const rawData = await activeAdapter.load();

    if (!rawData) {
      return null;
    }

    // Check if migration is needed
    let data = rawData;
    if (needsMigration(rawData as unknown as Record<string, unknown>)) {
      data = migrateData(rawData as unknown as Record<string, unknown>);
      // Save migrated data
      await activeAdapter.save(data);
    }

    // Validate data structure
    const result = AppDataSchema.safeParse(data);
    if (!result.success) {
      console.error('Data validation failed:', result.error);
      return null;
    }

    return result.data as AppData;
  } catch (error) {
    console.error('Failed to load app data:', error);
    return null;
  }
}

/**
 * Save app data to storage with validation
 */
export async function saveAppData(data: AppData): Promise<void> {
  // Ensure version is set
  const dataToSave: AppData = {
    ...data,
    version: CURRENT_VERSION,
    lastUpdated: new Date().toISOString(),
  };

  // Validate before saving
  const result = AppDataSchema.safeParse(dataToSave);
  if (!result.success) {
    console.error('Data validation failed before save:', result.error);
    throw new Error('Invalid data structure');
  }

  await activeAdapter.save(dataToSave);
}

/**
 * Clear all app data
 */
export async function clearAppData(): Promise<void> {
  await activeAdapter.clear();
}

/**
 * Export app data as JSON string
 */
export async function exportAppData(): Promise<string> {
  return activeAdapter.export();
}

/**
 * Import app data from JSON string
 */
export async function importAppData(jsonString: string): Promise<AppData> {
  // Parse and validate
  const parsed = JSON.parse(jsonString);

  // Migrate if needed
  let data = parsed;
  if (needsMigration(parsed)) {
    data = migrateData(parsed);
  }

  // Validate
  const result = AppDataSchema.safeParse(data);
  if (!result.success) {
    throw new Error(`Invalid data format: ${result.error.message}`);
  }

  // Save to storage
  await activeAdapter.save(result.data as AppData);

  return result.data as AppData;
}

// Re-export for convenience
export { CURRENT_VERSION } from './migrations';
