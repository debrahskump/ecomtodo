// Core Types for E-commerce Todo App

export type TaskStatus = 'todo' | 'doing' | 'done';

export type RecurrenceType = 'daily' | 'weekly' | 'monthly' | 'custom';

export interface Reminder {
  id: string;
  time: string; // ISO date string
  enabled: boolean;
  lastTriggeredAt?: string;
}

export interface RecurrenceRule {
  type: RecurrenceType;
  interval?: number; // For custom: every N days/weeks
  unit?: 'days' | 'weeks';
}

// Category-specific field definitions
export interface InventoryFields {
  supplierName?: string;
  skuOrProduct?: string;
  quantity?: number;
  orderDate?: string;
  expectedDeliveryDate?: string;
  deliveryDestination?: string;
  costEstimate?: number;
  trackingLink?: string;
}

export interface ContentFields {
  assetType?: string;
  channel?: string;
  conceptNote?: string;
  deadline?: string;
  fileLink?: string;
}

export interface WebsiteFields {
  pageOrTemplate?: string;
  issueType?: string;
  url?: string;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  qaChecklist?: string[];
}

export interface AdsFields {
  platform?: string;
  campaignName?: string;
  objective?: string;
  budgetNotes?: string;
  kpiTarget?: string;
  startDate?: string;
  endDate?: string;
}

export interface SocialsFields {
  platform?: string;
  postType?: string;
  captionAngle?: string;
  scheduledAt?: string;
  creativeLink?: string;
}

export interface InfluencerOutreachFields {
  creatorName?: string;
  platform?: string;
  handle?: string;
  outreachStatus?: 'not_contacted' | 'contacted' | 'negotiating' | 'confirmed' | 'declined';
  offerNotes?: string;
  shipDate?: string;
  postDueDate?: string;
  profileLink?: string;
}

export type CategorySpecificFields =
  | InventoryFields
  | ContentFields
  | WebsiteFields
  | AdsFields
  | SocialsFields
  | InfluencerOutreachFields;

export interface Task {
  id: string;
  title: string;
  categoryId: string;
  priority: string; // References priority id
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;

  // Optional fields
  description?: string;
  dueAt?: string;
  reminders?: Reminder[];

  // Recurring task support
  recurrence?: RecurrenceRule;
  parentTaskId?: string; // For generated recurring instances
  completedInstances?: string[]; // ISO dates of completed instances

  // Category-specific fields stored as JSON
  categoryFields?: CategorySpecificFields;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  order: number;
  enabledFields?: string[]; // Which category-specific fields are enabled
  isDefault?: boolean;
}

export interface Priority {
  id: string;
  label: string;
  color: string;
  order: number;
}

export interface AppSettings {
  defaultReminderLeadTime: number; // minutes before due date
  snoozeOptions: number[]; // array of minutes
  theme: 'light' | 'dark' | 'system';
}

export interface AppData {
  version: number;
  tasks: Task[];
  categories: Category[];
  priorities: Priority[];
  settings: AppSettings;
  lastUpdated: string;
}

// Filter types for All Tasks view
export interface TaskFilters {
  categories: string[];
  priorities: string[];
  statuses: TaskStatus[];
  dateRange?: {
    start?: string;
    end?: string;
  };
  searchQuery: string;
}

export type SortOption = 'priority' | 'dueDate' | 'createdAt' | 'category';
export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
  field: SortOption;
  direction: SortDirection;
}

// Category field definitions for settings
export interface CategoryFieldDefinition {
  key: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'select' | 'url' | 'textarea' | 'checklist';
  options?: string[]; // For select type
  placeholder?: string;
}

export interface CategoryFieldConfig {
  categoryType: string;
  fields: CategoryFieldDefinition[];
}
