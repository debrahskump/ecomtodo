import { z } from 'zod';

export const TaskStatusSchema = z.enum(['todo', 'doing', 'done']);

export const RecurrenceTypeSchema = z.enum(['daily', 'weekly', 'monthly', 'custom']);

export const ReminderSchema = z.object({
  id: z.string().uuid(),
  time: z.string().datetime({ offset: true }).or(z.string()),
  enabled: z.boolean(),
  lastTriggeredAt: z.string().optional(),
});

export const RecurrenceRuleSchema = z.object({
  type: RecurrenceTypeSchema,
  interval: z.number().positive().optional(),
  unit: z.enum(['days', 'weeks']).optional(),
});

// Category-specific field schemas
export const InventoryFieldsSchema = z.object({
  supplierName: z.string().optional(),
  skuOrProduct: z.string().optional(),
  quantity: z.number().optional(),
  orderDate: z.string().optional(),
  expectedDeliveryDate: z.string().optional(),
  deliveryDestination: z.string().optional(),
  costEstimate: z.number().optional(),
  trackingLink: z.string().url().optional().or(z.literal('')),
}).strict().optional();

export const ContentFieldsSchema = z.object({
  assetType: z.string().optional(),
  channel: z.string().optional(),
  conceptNote: z.string().optional(),
  deadline: z.string().optional(),
  fileLink: z.string().url().optional().or(z.literal('')),
}).strict().optional();

export const WebsiteFieldsSchema = z.object({
  pageOrTemplate: z.string().optional(),
  issueType: z.string().optional(),
  url: z.string().url().optional().or(z.literal('')),
  severity: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  qaChecklist: z.array(z.string()).optional(),
}).strict().optional();

export const AdsFieldsSchema = z.object({
  platform: z.string().optional(),
  campaignName: z.string().optional(),
  objective: z.string().optional(),
  budgetNotes: z.string().optional(),
  kpiTarget: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
}).strict().optional();

export const SocialsFieldsSchema = z.object({
  platform: z.string().optional(),
  postType: z.string().optional(),
  captionAngle: z.string().optional(),
  scheduledAt: z.string().optional(),
  creativeLink: z.string().url().optional().or(z.literal('')),
}).strict().optional();

export const InfluencerOutreachFieldsSchema = z.object({
  creatorName: z.string().optional(),
  platform: z.string().optional(),
  handle: z.string().optional(),
  outreachStatus: z.enum(['not_contacted', 'contacted', 'negotiating', 'confirmed', 'declined']).optional(),
  offerNotes: z.string().optional(),
  shipDate: z.string().optional(),
  postDueDate: z.string().optional(),
  profileLink: z.string().url().optional().or(z.literal('')),
}).strict().optional();

export const CategorySpecificFieldsSchema = z.union([
  InventoryFieldsSchema,
  ContentFieldsSchema,
  WebsiteFieldsSchema,
  AdsFieldsSchema,
  SocialsFieldsSchema,
  InfluencerOutreachFieldsSchema,
]).optional();

export const TaskSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1, 'Title is required'),
  categoryId: z.string().uuid(),
  priority: z.string(),
  status: TaskStatusSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
  description: z.string().optional(),
  dueAt: z.string().optional(),
  reminders: z.array(ReminderSchema).optional(),
  recurrence: RecurrenceRuleSchema.optional(),
  parentTaskId: z.string().uuid().optional(),
  completedInstances: z.array(z.string()).optional(),
  categoryFields: z.record(z.string(), z.unknown()).optional(),
});

export const TaskCreateSchema = TaskSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const TaskUpdateSchema = TaskSchema.partial().required({ id: true });

export type TaskSchemaType = z.infer<typeof TaskSchema>;
export type TaskCreateSchemaType = z.infer<typeof TaskCreateSchema>;
export type TaskUpdateSchemaType = z.infer<typeof TaskUpdateSchema>;
