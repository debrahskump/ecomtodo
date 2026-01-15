import { AppData } from '@/types';

// Current schema version
export const CURRENT_VERSION = 1;

// Type for migration functions
type MigrationFn = (data: Record<string, unknown>) => Record<string, unknown>;

// Registry of migrations - each migrates from version N to N+1
const migrations: Record<number, MigrationFn> = {
  // Example migration from v0 to v1 (initial setup - no-op)
  // 0: (data) => {
  //   return { ...data, newField: 'default' };
  // },
};

/**
 * Migrate data from any version to the current version
 */
export function migrateData(data: Record<string, unknown>): AppData {
  let currentData = { ...data };
  let version = (currentData.version as number) || 0;

  // Apply migrations sequentially
  while (version < CURRENT_VERSION) {
    const migration = migrations[version];
    if (migration) {
      currentData = migration(currentData);
    }
    version++;
    currentData.version = version;
  }

  return currentData as unknown as AppData;
}

/**
 * Check if data needs migration
 */
export function needsMigration(data: Record<string, unknown>): boolean {
  const version = (data.version as number) || 0;
  return version < CURRENT_VERSION;
}

/**
 * Get the version of stored data
 */
export function getDataVersion(data: Record<string, unknown>): number {
  return (data.version as number) || 0;
}
