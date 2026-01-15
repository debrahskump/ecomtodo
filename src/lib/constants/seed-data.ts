import { Task, AppData } from '@/types';
import { DEFAULT_CATEGORIES, DEFAULT_PRIORITIES, DEFAULT_SETTINGS } from './defaults';
import { CURRENT_VERSION } from '@/lib/storage/migrations';
import { addDays, addHours, subDays, format } from 'date-fns';

const now = new Date();
const today = format(now, "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'");

// Helper to create task IDs
const createId = (prefix: string, num: number) =>
  `${prefix}-${num.toString().padStart(4, '0')}-0000-0000-000000000000`;

export const SEED_TASKS: Task[] = [
  // Inventory tasks (3+)
  {
    id: createId('task', 1),
    title: 'Reorder bestselling product SKU-2847',
    categoryId: 'cat-inventory',
    priority: 'priority-do-now',
    status: 'todo',
    createdAt: subDays(now, 2).toISOString(),
    updatedAt: today,
    description: 'Stock is running low on our top seller. Need to place order with supplier ASAP.',
    dueAt: addDays(now, 1).toISOString(),
    categoryFields: {
      supplierName: 'Premier Goods Co.',
      skuOrProduct: 'SKU-2847',
      quantity: 500,
      costEstimate: 2500,
    },
  },
  {
    id: createId('task', 2),
    title: 'Check inventory levels for summer collection',
    categoryId: 'cat-inventory',
    priority: 'priority-medium',
    status: 'todo',
    createdAt: subDays(now, 5).toISOString(),
    updatedAt: today,
    description: 'Weekly inventory audit for all summer items',
    dueAt: addDays(now, 3).toISOString(),
    recurrence: {
      type: 'weekly',
    },
    categoryFields: {
      deliveryDestination: 'Main Warehouse',
    },
  },
  {
    id: createId('task', 3),
    title: 'Follow up on delayed shipment #45892',
    categoryId: 'cat-inventory',
    priority: 'priority-high',
    status: 'doing',
    createdAt: subDays(now, 3).toISOString(),
    updatedAt: today,
    description: 'Shipment was supposed to arrive 2 days ago. Contact supplier.',
    categoryFields: {
      supplierName: 'Global Imports LLC',
      trackingLink: 'https://tracking.example.com/45892',
      expectedDeliveryDate: subDays(now, 2).toISOString(),
    },
  },

  // Content tasks (3+)
  {
    id: createId('task', 4),
    title: 'Create product photos for new arrivals',
    categoryId: 'cat-content',
    priority: 'priority-high',
    status: 'todo',
    createdAt: subDays(now, 1).toISOString(),
    updatedAt: today,
    description: 'Need lifestyle shots and flat lays for 5 new products launching next week',
    dueAt: addDays(now, 4).toISOString(),
    categoryFields: {
      assetType: 'Photo',
      channel: 'Website',
      conceptNote: 'Clean white background + lifestyle shots showing product in use',
    },
  },
  {
    id: createId('task', 5),
    title: 'Write blog post: Summer styling guide',
    categoryId: 'cat-content',
    priority: 'priority-medium',
    status: 'todo',
    createdAt: subDays(now, 4).toISOString(),
    updatedAt: today,
    description: 'SEO-focused blog post featuring our summer collection',
    dueAt: addDays(now, 7).toISOString(),
    categoryFields: {
      assetType: 'Blog Post',
      channel: 'Website',
      conceptNote: '10 ways to style our summer pieces - focus on versatility',
    },
  },
  {
    id: createId('task', 6),
    title: 'Edit TikTok video batch',
    categoryId: 'cat-content',
    priority: 'priority-do-now',
    status: 'doing',
    createdAt: subDays(now, 1).toISOString(),
    updatedAt: today,
    description: 'Edit 5 TikTok videos from last week shoot',
    dueAt: addDays(now, 1).toISOString(),
    categoryFields: {
      assetType: 'Video',
      channel: 'TikTok',
      deadline: addDays(now, 1).toISOString(),
    },
  },

  // Website tasks (3+)
  {
    id: createId('task', 7),
    title: 'Fix checkout button not working on mobile',
    categoryId: 'cat-website',
    priority: 'priority-do-now',
    status: 'todo',
    createdAt: subDays(now, 0).toISOString(),
    updatedAt: today,
    description: 'Multiple customer complaints about checkout button being unresponsive on iOS Safari',
    dueAt: addDays(now, 0).toISOString(),
    categoryFields: {
      pageOrTemplate: 'Checkout Page',
      issueType: 'Bug',
      severity: 'critical',
      url: 'https://store.example.com/checkout',
    },
  },
  {
    id: createId('task', 8),
    title: 'Update homepage hero banner',
    categoryId: 'cat-website',
    priority: 'priority-high',
    status: 'todo',
    createdAt: subDays(now, 2).toISOString(),
    updatedAt: today,
    description: 'Replace winter banner with summer sale creative',
    dueAt: addDays(now, 2).toISOString(),
    categoryFields: {
      pageOrTemplate: 'Homepage',
      issueType: 'Content Update',
      severity: 'medium',
    },
  },
  {
    id: createId('task', 9),
    title: 'Add size guide to product pages',
    categoryId: 'cat-website',
    priority: 'priority-low',
    status: 'todo',
    createdAt: subDays(now, 7).toISOString(),
    updatedAt: today,
    description: 'Create and add size guide popup to all clothing product pages',
    dueAt: addDays(now, 14).toISOString(),
    categoryFields: {
      pageOrTemplate: 'Product Detail Page',
      issueType: 'Feature',
      severity: 'low',
    },
  },

  // Ads tasks (3+)
  {
    id: createId('task', 10),
    title: 'Launch summer sale Meta campaign',
    categoryId: 'cat-ads',
    priority: 'priority-do-now',
    status: 'doing',
    createdAt: subDays(now, 3).toISOString(),
    updatedAt: today,
    description: 'Set up and launch the summer sale campaign with approved creatives',
    dueAt: addDays(now, 0).toISOString(),
    categoryFields: {
      platform: 'Meta',
      campaignName: 'Summer Sale 2024',
      objective: 'Sales',
      budgetNotes: '$500/day for first week, scale based on ROAS',
      kpiTarget: '3x ROAS',
      startDate: addDays(now, 0).toISOString(),
      endDate: addDays(now, 14).toISOString(),
    },
  },
  {
    id: createId('task', 11),
    title: 'Review Google Ads performance',
    categoryId: 'cat-ads',
    priority: 'priority-medium',
    status: 'todo',
    createdAt: subDays(now, 1).toISOString(),
    updatedAt: today,
    description: 'Weekly review of search and shopping campaigns',
    dueAt: addDays(now, 2).toISOString(),
    recurrence: {
      type: 'weekly',
    },
    categoryFields: {
      platform: 'Google',
      campaignName: 'All Campaigns',
      objective: 'Sales',
    },
  },
  {
    id: createId('task', 12),
    title: 'Create TikTok Spark Ads',
    categoryId: 'cat-ads',
    priority: 'priority-high',
    status: 'todo',
    createdAt: subDays(now, 2).toISOString(),
    updatedAt: today,
    description: 'Set up Spark Ads using top performing organic TikToks',
    dueAt: addDays(now, 3).toISOString(),
    categoryFields: {
      platform: 'TikTok',
      campaignName: 'Spark Ads Q2',
      objective: 'Traffic',
      budgetNotes: '$200/day test budget',
    },
  },

  // Socials tasks (3+)
  {
    id: createId('task', 13),
    title: 'Post product launch announcement',
    categoryId: 'cat-socials',
    priority: 'priority-high',
    status: 'todo',
    createdAt: subDays(now, 1).toISOString(),
    updatedAt: today,
    description: 'Carousel post announcing new summer collection',
    dueAt: addDays(now, 1).toISOString(),
    categoryFields: {
      platform: 'Instagram',
      postType: 'Carousel',
      captionAngle: 'Summer is HERE! Introducing our freshest collection yet...',
      scheduledAt: addHours(addDays(now, 1), 10).toISOString(),
    },
  },
  {
    id: createId('task', 14),
    title: 'Respond to comments and DMs',
    categoryId: 'cat-socials',
    priority: 'priority-medium',
    status: 'todo',
    createdAt: subDays(now, 0).toISOString(),
    updatedAt: today,
    description: 'Daily community management across all platforms',
    dueAt: addDays(now, 0).toISOString(),
    recurrence: {
      type: 'daily',
    },
    categoryFields: {
      platform: 'Instagram',
      postType: 'Other',
    },
  },
  {
    id: createId('task', 15),
    title: 'Film behind-the-scenes story',
    categoryId: 'cat-socials',
    priority: 'priority-low',
    status: 'todo',
    createdAt: subDays(now, 3).toISOString(),
    updatedAt: today,
    description: 'Show packing orders and warehouse process',
    dueAt: addDays(now, 5).toISOString(),
    categoryFields: {
      platform: 'Instagram',
      postType: 'Story',
      captionAngle: 'Take followers behind the scenes of order fulfillment',
    },
  },

  // Influencer Outreach tasks (3+)
  {
    id: createId('task', 16),
    title: 'Send product to @sarahstyles',
    categoryId: 'cat-influencer',
    priority: 'priority-high',
    status: 'todo',
    createdAt: subDays(now, 2).toISOString(),
    updatedAt: today,
    description: 'Ship summer collection samples for review',
    dueAt: addDays(now, 1).toISOString(),
    categoryFields: {
      creatorName: 'Sarah Johnson',
      platform: 'Instagram',
      handle: '@sarahstyles',
      outreachStatus: 'confirmed',
      offerNotes: 'Gifted + $500 for 1 reel + 3 stories',
      postDueDate: addDays(now, 14).toISOString(),
      profileLink: 'https://instagram.com/sarahstyles',
    },
  },
  {
    id: createId('task', 17),
    title: 'Follow up with TikTok creators',
    categoryId: 'cat-influencer',
    priority: 'priority-medium',
    status: 'todo',
    createdAt: subDays(now, 4).toISOString(),
    updatedAt: today,
    description: 'Check in with 3 creators who havent responded to initial outreach',
    dueAt: addDays(now, 2).toISOString(),
    categoryFields: {
      platform: 'TikTok',
      outreachStatus: 'contacted',
      offerNotes: 'Batch follow-up for micro-influencers (10-50k followers)',
    },
  },
  {
    id: createId('task', 18),
    title: 'Research new YouTube reviewers',
    categoryId: 'cat-influencer',
    priority: 'priority-low',
    status: 'todo',
    createdAt: subDays(now, 5).toISOString(),
    updatedAt: today,
    description: 'Find 5 new YouTube creators in our niche for Q3 partnerships',
    dueAt: addDays(now, 10).toISOString(),
    categoryFields: {
      platform: 'YouTube',
      outreachStatus: 'not_contacted',
      offerNotes: 'Looking for channels with 50k-200k subs, fashion/lifestyle focus',
    },
  },
];

export function generateSeedData(): AppData {
  return {
    version: CURRENT_VERSION,
    tasks: SEED_TASKS,
    categories: DEFAULT_CATEGORIES,
    priorities: DEFAULT_PRIORITIES,
    settings: DEFAULT_SETTINGS,
    lastUpdated: new Date().toISOString(),
  };
}
