import { z } from 'zod';
import { TaskSchema } from './task';
import { CategorySchema } from './category';
import { PrioritySchema } from './priority';

export const AppSettingsSchema = z.object({
  defaultReminderLeadTime: z.number().int().min(0),
  snoozeOptions: z.array(z.number().int().positive()),
  theme: z.enum(['light', 'dark', 'system']),
});

export const AppDataSchema = z.object({
  version: z.number().int().positive(),
  tasks: z.array(TaskSchema),
  categories: z.array(CategorySchema),
  priorities: z.array(PrioritySchema),
  settings: AppSettingsSchema,
  lastUpdated: z.string(),
});

export type AppSettingsSchemaType = z.infer<typeof AppSettingsSchema>;
export type AppDataSchemaType = z.infer<typeof AppDataSchema>;

// Export schema for import validation
export const ImportDataSchema = AppDataSchema;
