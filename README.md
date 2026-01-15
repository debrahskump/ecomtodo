# ecomtodo - Task Manager for E-commerce

A focused task management application designed for small e-commerce business owners. Reduce mental load by organizing inventory, content, ads, socials, and influencer outreach in one place.

## Features

- **Categories View**: Organize tasks by category (Inventory, Content, Website, Ads, Socials, Influencer Outreach)
- **All Tasks View**: See everything in one unified list with filtering and sorting
- **Quick Add**: Press `N` or `Cmd/Ctrl+K` to quickly add tasks
- **Search**: Press `/` to search across all tasks
- **Recurring Tasks**: Support for daily, weekly, monthly, and custom recurrence
- **Reminders**: In-app reminder center with browser notifications (when app is open)
- **Customization**: Rename/recolor categories, add custom categories, customize priority levels
- **Category-Specific Fields**: Toggle fields like supplier info, campaign details, creator handles per category
- **Data Export/Import**: Backup and restore your data as JSON
- **Local Storage**: All data stored locally in your browser - no account needed

## Tech Stack

- Next.js 14+ (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui components
- Zod for schema validation
- localStorage persistence with migration support

## Local Development

### Prerequisites

- Node.js 18+
- npm

### Setup

1. Navigate to the project:
```bash
cd ecom-todo
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

The app will load with sample data on first run to help you explore the features.

## Deploy to Vercel

### Option 1: Vercel CLI (Recommended)

```bash
# Install Vercel CLI if you haven't
npm i -g vercel

# Login to Vercel
vercel login

# Deploy (follow prompts)
vercel

# Deploy to production
vercel --prod
```

### Option 2: Git + Vercel Dashboard

1. Push your code to a GitHub repository

2. Go to [vercel.com](https://vercel.com)

3. Click "New Project"

4. Import your GitHub repository

5. Click "Deploy"

No environment variables are needed - the app uses localStorage for all data persistence.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Categories View (home)
│   ├── all-tasks/         # All Tasks View
│   └── settings/          # Settings page
├── components/
│   ├── ui/                # shadcn/ui components
│   ├── layout/            # Header, AppShell, ReminderCenter
│   └── tasks/             # TaskCard, TaskDrawer, QuickAddModal, etc.
├── lib/
│   ├── context/           # React Context for state management
│   ├── hooks/             # Custom hooks (reminders, keyboard shortcuts)
│   ├── schemas/           # Zod validation schemas
│   ├── storage/           # Storage abstraction layer
│   └── constants/         # Default values, seed data
└── types/                 # TypeScript type definitions
```

## Storage Architecture

The app uses a storage abstraction layer that makes it easy to swap localStorage for another backend:

```typescript
interface StorageAdapter {
  load(): Promise<AppData | null>;
  save(data: AppData): Promise<void>;
  clear(): Promise<void>;
  export(): Promise<string>;
  import(jsonString: string): Promise<void>;
}
```

Data versioning and migrations are supported - see `src/lib/storage/migrations.ts`.

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `N` or `Cmd/Ctrl+K` | Quick add task |
| `/` or `Cmd/Ctrl+/` | Search |
| `Cmd/Ctrl+.` | Toggle between Categories and All Tasks view |
| `Escape` | Close modals/drawers |

## Testing Checklist

### Core Functionality
- [ ] App loads with seed data on first visit
- [ ] Create a new task via Quick Add modal
- [ ] Edit a task via the task drawer
- [ ] Mark a task as done (checkbox)
- [ ] Delete a task
- [ ] Change task priority inline
- [ ] Change task status inline

### Categories View
- [ ] All categories display with correct colors
- [ ] Tasks grouped under correct categories
- [ ] Collapse/expand categories
- [ ] Sort tasks within category
- [ ] Add task to specific category

### All Tasks View
- [ ] All tasks display with category color indicators
- [ ] Search filters tasks correctly
- [ ] Category filter works
- [ ] Priority filter works
- [ ] Status filter works
- [ ] Date range filter works
- [ ] Sorting works (priority, date, category)

### Settings
- [ ] Add a new category
- [ ] Rename a category
- [ ] Change category color
- [ ] Delete a category (with task reassignment)
- [ ] Enable/disable category-specific fields
- [ ] Add a new priority
- [ ] Edit priority label/color
- [ ] Delete a priority
- [ ] Change default reminder time
- [ ] Export data as JSON
- [ ] Import data from JSON
- [ ] Reset to defaults

### Recurring Tasks
- [ ] Create a recurring task
- [ ] Complete a recurring task
- [ ] Verify next occurrence is created

### Reminders
- [ ] Overdue tasks appear in reminder center
- [ ] Upcoming tasks appear in reminder center
- [ ] Snooze a reminder
- [ ] Dismiss a reminder

### Keyboard Shortcuts
- [ ] `N` opens Quick Add
- [ ] `/` opens Search
- [ ] `Escape` closes modals

### Responsive Design
- [ ] Desktop layout works correctly
- [ ] Mobile layout is usable

## Limitations

- **Browser Notifications**: Only work when the app tab is open. No background/push notifications.
- **Single User**: No authentication or multi-user support - designed for solo operators.
- **Local Storage**: Data is stored in the browser. Clearing browser data will delete all tasks.
- **No Sync**: Data doesn't sync across devices (use export/import for backup).

## License

MIT
