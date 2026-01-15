import { Category, Priority, AppSettings, CategoryFieldConfig, CategoryFieldDefinition } from '@/types';

// Default priority levels
export const DEFAULT_PRIORITIES: Priority[] = [
  { id: 'priority-do-now', label: 'Do Now', color: '#ef4444', order: 0 },
  { id: 'priority-high', label: 'High', color: '#f97316', order: 1 },
  { id: 'priority-medium', label: 'Medium', color: '#eab308', order: 2 },
  { id: 'priority-low', label: 'Low', color: '#22c55e', order: 3 },
];

// Default categories
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-inventory', name: 'Inventory', color: '#8b5cf6', order: 0, isDefault: true, enabledFields: [] },
  { id: 'cat-content', name: 'Content', color: '#ec4899', order: 1, isDefault: true, enabledFields: [] },
  { id: 'cat-website', name: 'Website', color: '#3b82f6', order: 2, isDefault: true, enabledFields: [] },
  { id: 'cat-ads', name: 'Ads', color: '#f97316', order: 3, isDefault: true, enabledFields: [] },
  { id: 'cat-socials', name: 'Socials', color: '#06b6d4', order: 4, isDefault: true, enabledFields: [] },
  { id: 'cat-influencer', name: 'Influencer Outreach', color: '#10b981', order: 5, isDefault: true, enabledFields: [] },
];

// Default app settings
export const DEFAULT_SETTINGS: AppSettings = {
  defaultReminderLeadTime: 30, // 30 minutes before
  snoozeOptions: [5, 15, 30, 60, 1440], // 5min, 15min, 30min, 1hr, 1day
  theme: 'system',
};

// Category-specific field configurations
export const CATEGORY_FIELD_CONFIGS: Record<string, CategoryFieldDefinition[]> = {
  'cat-inventory': [
    { key: 'supplierName', label: 'Supplier Name', type: 'text', placeholder: 'e.g., ABC Suppliers' },
    { key: 'skuOrProduct', label: 'SKU / Product', type: 'text', placeholder: 'e.g., SKU-12345' },
    { key: 'quantity', label: 'Quantity', type: 'number', placeholder: '0' },
    { key: 'orderDate', label: 'Order Date', type: 'date' },
    { key: 'expectedDeliveryDate', label: 'Expected Delivery', type: 'date' },
    { key: 'deliveryDestination', label: 'Delivery Destination', type: 'text', placeholder: 'e.g., Warehouse A' },
    { key: 'costEstimate', label: 'Cost Estimate ($)', type: 'number', placeholder: '0.00' },
    { key: 'trackingLink', label: 'Tracking Link', type: 'url', placeholder: 'https://' },
  ],
  'cat-content': [
    { key: 'assetType', label: 'Asset Type', type: 'select', options: ['Photo', 'Video', 'Graphic', 'Blog Post', 'Email', 'Other'] },
    { key: 'channel', label: 'Channel', type: 'select', options: ['Instagram', 'TikTok', 'YouTube', 'Website', 'Email', 'Pinterest', 'Other'] },
    { key: 'conceptNote', label: 'Concept Note', type: 'textarea', placeholder: 'Brief description of the content concept...' },
    { key: 'deadline', label: 'Deadline', type: 'date' },
    { key: 'fileLink', label: 'File Link', type: 'url', placeholder: 'https://' },
  ],
  'cat-website': [
    { key: 'pageOrTemplate', label: 'Page / Template', type: 'text', placeholder: 'e.g., Product Page' },
    { key: 'issueType', label: 'Issue Type', type: 'select', options: ['Bug', 'Feature', 'Content Update', 'Design', 'Performance', 'SEO'] },
    { key: 'url', label: 'URL', type: 'url', placeholder: 'https://' },
    { key: 'severity', label: 'Severity', type: 'select', options: ['low', 'medium', 'high', 'critical'] },
    { key: 'qaChecklist', label: 'QA Checklist', type: 'textarea', placeholder: 'One item per line...' },
  ],
  'cat-ads': [
    { key: 'platform', label: 'Platform', type: 'select', options: ['Meta', 'Google', 'TikTok', 'Pinterest', 'Snapchat', 'Other'] },
    { key: 'campaignName', label: 'Campaign Name', type: 'text', placeholder: 'e.g., Summer Sale 2024' },
    { key: 'objective', label: 'Objective', type: 'select', options: ['Awareness', 'Traffic', 'Engagement', 'Leads', 'Sales', 'App Installs'] },
    { key: 'budgetNotes', label: 'Budget Notes', type: 'textarea', placeholder: 'Daily/lifetime budget details...' },
    { key: 'kpiTarget', label: 'KPI Target', type: 'text', placeholder: 'e.g., 3x ROAS' },
    { key: 'startDate', label: 'Start Date', type: 'date' },
    { key: 'endDate', label: 'End Date', type: 'date' },
  ],
  'cat-socials': [
    { key: 'platform', label: 'Platform', type: 'select', options: ['Instagram', 'TikTok', 'Twitter/X', 'Facebook', 'LinkedIn', 'Pinterest', 'YouTube', 'Other'] },
    { key: 'postType', label: 'Post Type', type: 'select', options: ['Feed Post', 'Story', 'Reel', 'Carousel', 'Video', 'Live', 'Poll', 'Other'] },
    { key: 'captionAngle', label: 'Caption Angle', type: 'textarea', placeholder: 'Key message or hook...' },
    { key: 'scheduledAt', label: 'Scheduled Time', type: 'date' },
    { key: 'creativeLink', label: 'Creative Link', type: 'url', placeholder: 'https://' },
  ],
  'cat-influencer': [
    { key: 'creatorName', label: 'Creator Name', type: 'text', placeholder: 'e.g., Jane Doe' },
    { key: 'platform', label: 'Platform', type: 'select', options: ['Instagram', 'TikTok', 'YouTube', 'Twitter/X', 'Pinterest', 'Other'] },
    { key: 'handle', label: 'Handle', type: 'text', placeholder: '@username' },
    { key: 'outreachStatus', label: 'Outreach Status', type: 'select', options: ['not_contacted', 'contacted', 'negotiating', 'confirmed', 'declined'] },
    { key: 'offerNotes', label: 'Offer Notes', type: 'textarea', placeholder: 'Compensation, deliverables...' },
    { key: 'shipDate', label: 'Product Ship Date', type: 'date' },
    { key: 'postDueDate', label: 'Post Due Date', type: 'date' },
    { key: 'profileLink', label: 'Profile Link', type: 'url', placeholder: 'https://' },
  ],
};

// Get field config for a category
export function getCategoryFieldConfig(categoryId: string): CategoryFieldDefinition[] {
  return CATEGORY_FIELD_CONFIGS[categoryId] || [];
}

// Color palette for categories (users can choose from these)
export const CATEGORY_COLOR_PALETTE = [
  '#ef4444', // red
  '#f97316', // orange
  '#eab308', // yellow
  '#22c55e', // green
  '#10b981', // emerald
  '#06b6d4', // cyan
  '#3b82f6', // blue
  '#6366f1', // indigo
  '#8b5cf6', // violet
  '#a855f7', // purple
  '#ec4899', // pink
  '#f43f5e', // rose
  '#64748b', // slate
  '#78716c', // stone
];

// Priority color palette
export const PRIORITY_COLOR_PALETTE = [
  '#ef4444', // red
  '#f97316', // orange
  '#eab308', // yellow
  '#22c55e', // green
  '#3b82f6', // blue
  '#8b5cf6', // violet
  '#64748b', // slate
];
