# Reusable Components - Complete Usage Guide

This guide covers all reusable components for building consistent, professional pages across your Angular application.

## 📦 Available Components

1. **Page Header** - Compact header with gradient background
2. **Filter Panel** - Flexible filtering system
3. **Pagination** - Advanced pagination controls
4. **Stats Cards** - Eye-catching statistics display

---

## 1. Page Header Component

### Files
- `page-header.component.ts`
- `page-header.component.html`
- `page-header.component.scss`

### Quick Start

```typescript
// Import in your component
import { PageHeaderComponent, Breadcrumb } from 'app/shared/Page-Header/page-header.component';

@Component({
  imports: [PageHeaderComponent]
})
export class YourComponent {
  breadcrumbs: Breadcrumb[] = [
    { label: 'Dashboard', url: '/dashboard' },
    { label: 'Current Page' }
  ];
}
```

```html
<app-page-header
  title="Page Title"
  description="Brief description"
  icon="groups"
  [breadcrumbs]="breadcrumbs"
  [actionTemplate]="headerActions">
</app-page-header>

<ng-template #headerActions>
  <button mat-flat-button (click)="action()">Action</button>
</ng-template>
```

### Properties

| Property | Type | Description |
|----------|------|-------------|
| `title` | `string` | Main page title (required) |
| `description` | `string` | Subtitle text |
| `icon` | `string` | Material icon name |
| `breadcrumbs` | `Breadcrumb[]` | Navigation breadcrumbs |
| `actionTemplate` | `TemplateRef` | Template for action buttons |

---

## 2. Filter Panel Component

### Files
- `filter-panel.component.ts`
- `filter-panel.component.html`
- `filter-panel.component.scss`

### Quick Start

```typescript
// Import in your component
import { FilterPanelComponent, FilterField, FilterChangeEvent } from 'app/shared/Filter-Panel/filter-panel.component';

@Component({
  imports: [FilterPanelComponent]
})
export class YourComponent {
  showFilterPanel = false;
  
  filterFields: FilterField[] = [
    {
      id: 'search',
      label: 'Search',
      type: 'text',
      placeholder: 'Search...',
      value: ''
    },
    {
      id: 'status',
      label: 'Status',
      type: 'select',
      value: 'all',
      options: [
        { label: 'All', value: 'all' },
        { label: 'Active', value: 'active' }
      ]
    }
  ];

  onFilterChange(event: FilterChangeEvent): void {
    console.log('Filter changed:', event.filterId, event.value);
  }

  onClearFilters(): void {
    console.log('Clear all filters');
  }

  toggleFilterPanel(): void {
    this.showFilterPanel = !this.showFilterPanel;
  }
}
```

```html
<app-filter-panel
  [fields]="filterFields"
  [showPanel]="showFilterPanel"
  [columns]="4"
  (filterChange)="onFilterChange($event)"
  (clearAll)="onClearFilters()"
  (togglePanel)="toggleFilterPanel()">
</app-filter-panel>
```

### Filter Field Types

**Text Input:**
```typescript
{
  id: 'search',
  label: 'Search',
  type: 'text',
  placeholder: 'Enter search term...',
  value: ''
}
```

**Select Dropdown:**
```typescript
{
  id: 'category',
  label: 'Category',
  type: 'select',
  value: 'all',
  options: [
    { label: 'All Categories', value: 'all' },
    { label: 'Category A', value: 'a' }
  ]
}
```

**Date Input:**
```typescript
{
  id: 'startDate',
  label: 'Start Date',
  type: 'date',
  value: ''
}
```

**Date Range:**
```typescript
{
  id: 'dateRange',
  label: 'Date Range',
  type: 'dateRange',
  value: { start: '', end: '' }
}
```

**Custom Template:**
```typescript
{
  id: 'custom',
  label: 'Custom Filter',
  type: 'custom',
  customTemplate: myTemplate,
  value: null
}
```

### Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `fields` | `FilterField[]` | `[]` | Array of filter configurations |
| `showPanel` | `boolean` | `false` | Panel visibility |
| `columns` | `number` | `4` | Number of columns (1-4) |
| `showToggleButton` | `boolean` | `true` | Show/hide toggle button |

### Events

| Event | Payload | Description |
|-------|---------|-------------|
| `filterChange` | `FilterChangeEvent` | Emitted when filter value changes |
| `clearAll` | `void` | Emitted when clear all is clicked |
| `togglePanel` | `void` | Emitted when toggle button clicked |

---

## 3. Pagination Component

### Files
- `pagination.component.ts`
- `pagination.component.html`
- `pagination.component.scss`

### Quick Start

```typescript
// Import in your component
import { PaginationComponent } from 'app/shared/Pagination/pagination.component';

@Component({
  imports: [PaginationComponent]
})
export class YourComponent {
  currentPage = 1;
  itemsPerPage = 10;
  totalItems = 150;

  onPageChange(page: number): void {
    this.currentPage = page;
  }

  onItemsPerPageChange(itemsPerPage: number): void {
    this.itemsPerPage = itemsPerPage;
    this.currentPage = 1;
  }
}
```

```html
<app-pagination
  [currentPage]="currentPage"
  [totalItems]="totalItems"
  [itemsPerPage]="itemsPerPage"
  [itemLabel]="'teachers'"
  [showItemsPerPageSelector]="true"
  [showPageNumbers]="true"
  (pageChange)="onPageChange($event)"
  (itemsPerPageChange)="onItemsPerPageChange($event)">
</app-pagination>
```

### Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `currentPage` | `number` | `1` | Current active page |
| `totalItems` | `number` | `0` | Total items across all pages |
| `itemsPerPage` | `number` | `10` | Items per page |
| `itemLabel` | `string` | `'items'` | Label for items (e.g., 'teachers') |
| `showItemsPerPageSelector` | `boolean` | `false` | Show items per page dropdown |
| `itemsPerPageOptions` | `number[]` | `[10,25,50,100]` | Available items per page options |
| `showPageNumbers` | `boolean` | `false` | Show page number buttons |
| `maxPageButtons` | `number` | `5` | Maximum page buttons to show |

### Events

| Event | Payload | Description |
|-------|---------|-------------|
| `pageChange` | `number` | Emitted when page changes |
| `itemsPerPageChange` | `number` | Emitted when items per page changes |

---

## 4. Stats Cards Component

### Files
- `stats-cards.component.ts`
- `stats-cards.component.html`
- `stats-cards.component.scss`

### Quick Start

```typescript
// Import in your component
import { StatsCardsComponent, StatCard } from 'app/shared/Stats-Cards/stats-cards.component';

@Component({
  imports: [StatsCardsComponent]
})
export class YourComponent {
  statsCards: StatCard[] = [
    {
      label: 'Total Users',
      value: 1234,
      icon: 'people',
      iconColor: 'indigo',
      trend: { value: 12, isPositive: true }
    },
    {
      label: 'Active Sessions',
      value: 456,
      icon: 'trending_up',
      iconColor: 'green'
    }
  ];
}
```

```html
<app-stats-cards
  [cards]="statsCards"
  [columns]="4"
  [compact]="false">
</app-stats-cards>
```

### StatCard Interface

```typescript
interface StatCard {
  label: string;           // Card label
  value: number | string;  // Display value
  icon: string;            // Material icon name
  iconColor: 'indigo' | 'green' | 'violet' | 'amber' | 'red' | 'blue' | 'orange' | 'pink';
  trend?: {                // Optional trend indicator
    value: number;         // Percentage change
    isPositive: boolean;   // Up or down
  };
}
```

### Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `cards` | `StatCard[]` | `[]` | Array of stat cards |
| `columns` | `number` | `4` | Number of columns (2, 3, or 4) |
| `compact` | `boolean` | `false` | Compact mode for smaller cards |

### Available Icon Colors

- `indigo` - Indigo/purple theme
- `green` - Success/positive theme
- `violet` - Violet/purple theme
- `amber` - Warning/attention theme
- `red` - Error/danger theme
- `blue` - Information theme
- `orange` - Alert theme
- `pink` - Accent theme

---

## 🎯 Complete Example: Teachers Page

Here's how all components work together:

### Component TypeScript

```typescript
import { Component, OnInit } from '@angular/core';
import { PageHeaderComponent, Breadcrumb } from 'app/shared/Page-Header/page-header.component';
import { FilterPanelComponent, FilterField, FilterChangeEvent } from 'app/shared/Filter-Panel/filter-panel.component';
import { PaginationComponent } from 'app/shared/Pagination/pagination.component';
import { StatsCardsComponent, StatCard } from 'app/shared/Stats-Cards/stats-cards.component';

@Component({
  selector: 'app-teachers',
  standalone: true,
  imports: [
    PageHeaderComponent,
    FilterPanelComponent,
    PaginationComponent,
    StatsCardsComponent,
  ],
  templateUrl: './teachers.component.html',
})
export class TeachersComponent implements OnInit {
  // Breadcrumbs
  breadcrumbs: Breadcrumb[] = [
    { label: 'Dashboard', url: '/dashboard' },
    { label: 'Academic', url: '/academic' },
    { label: 'Teachers' }
  ];

  // Stats
  get statsCards(): StatCard[] {
    return [
      { label: 'Total Teachers', value: 150, icon: 'groups', iconColor: 'indigo' },
      { label: 'Active', value: 142, icon: 'check_circle', iconColor: 'green' },
      { label: 'Class Teachers', value: 45, icon: 'class', iconColor: 'violet' },
      { label: 'Permanent', value: 120, icon: 'work', iconColor: 'amber' },
    ];
  }

  // Filters
  showFilterPanel = false;
  filterFields: FilterField[] = [
    {
      id: 'search',
      label: 'Search',
      type: 'text',
      placeholder: 'Name or number...',
      value: ''
    },
    {
      id: 'status',
      label: 'Status',
      type: 'select',
      value: 'all',
      options: [
        { label: 'All Statuses', value: 'all' },
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' }
      ]
    }
  ];

  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  totalItems = 150;

  // Methods
  onFilterChange(event: FilterChangeEvent): void {
    console.log('Filter changed:', event);
  }

  onClearFilters(): void {
    this.filterFields.forEach(f => f.value = f.type === 'select' ? 'all' : '');
  }

  toggleFilterPanel(): void {
    this.showFilterPanel = !this.showFilterPanel;
  }

  onPageChange(page: number): void {
    this.currentPage = page;
  }

  onItemsPerPageChange(itemsPerPage: number): void {
    this.itemsPerPage = itemsPerPage;
    this.currentPage = 1;
  }
}
```

### Component HTML

```html
<div class="absolute inset-0 flex min-w-0 flex-col overflow-y-auto">

  <!-- Page Header -->
  <app-page-header
    title="Teachers Management"
    description="Manage all teaching staff"
    icon="groups"
    [breadcrumbs]="breadcrumbs"
    [actionTemplate]="headerActions">
  </app-page-header>

  <ng-template #headerActions>
    <button mat-flat-button color="primary">
      <mat-icon>person_add</mat-icon>
      <span class="ml-2">Add Teacher</span>
    </button>
  </ng-template>

  <!-- Main Content -->
  <div class="bg-card -mt-10 flex-auto rounded-t-2xl p-6 shadow sm:p-10">

    <!-- Stats Cards -->
    <app-stats-cards [cards]="statsCards" [columns]="4"></app-stats-cards>

    <!-- Content Card -->
    <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border">
      
      <!-- Header with Filters -->
      <div class="p-6 border-b">
        <h3 class="text-xl font-bold mb-4">Teachers List</h3>
        
        <app-filter-panel
          [fields]="filterFields"
          [showPanel]="showFilterPanel"
          [columns]="4"
          (filterChange)="onFilterChange($event)"
          (clearAll)="onClearFilters()"
          (togglePanel)="toggleFilterPanel()">
        </app-filter-panel>
      </div>

      <!-- Your table/content here -->
      
      <!-- Pagination -->
      <app-pagination
        [currentPage]="currentPage"
        [totalItems]="totalItems"
        [itemsPerPage]="itemsPerPage"
        [itemLabel]="'teachers'"
        [showItemsPerPageSelector]="true"
        [showPageNumbers]="true"
        (pageChange)="onPageChange($event)"
        (itemsPerPageChange)="onItemsPerPageChange($event)">
      </app-pagination>
    </div>
  </div>
</div>
```

---

## 📁 Recommended File Structure

```
src/app/
├── shared/
│   ├── Page-Header/
│   │   ├── page-header.component.ts
│   │   ├── page-header.component.html
│   │   └── page-header.component.scss
│   ├── Filter-Panel/
│   │   ├── filter-panel.component.ts
│   │   ├── filter-panel.component.html
│   │   └── filter-panel.component.scss
│   ├── Pagination/
│   │   ├── pagination.component.ts
│   │   ├── pagination.component.html
│   │   └── pagination.component.scss
│   └── Stats-Cards/
│       ├── stats-cards.component.ts
│       ├── stats-cards.component.html
│       └── stats-cards.component.scss
└── pages/
    └── teachers/
        ├── teachers.component.ts
        └── teachers.component.html
```

---

## ✅ Best Practices

### 1. **Consistent Layouts**
Always use components together for consistency:
- Page Header at the top
- Stats Cards after header
- Filters before content
- Pagination at the bottom

### 2. **Responsive Design**
All components are mobile-friendly:
- Stats cards stack on mobile
- Filters collapse on small screens
- Pagination adapts button sizes

### 3. **Dark Mode**
All components support dark mode out of the box using Tailwind's `dark:` classes.

### 4. **Performance**
- Use `trackBy` in `*ngFor` loops
- Implement virtual scrolling for large datasets
- Lazy load filter options when needed

### 5. **Accessibility**
- All buttons have proper ARIA labels
- Form fields have associated labels
- Keyboard navigation works throughout

---

## 🎨 Customization

### Changing Colors

**Stats Cards:**
```typescript
// Use different icon colors
{ iconColor: 'green' }  // Success
{ iconColor: 'red' }    // Error
{ iconColor: 'blue' }   // Info
```

**Page Header:**
```html
<!-- Custom gradient -->
<app-page-header
  gradientClass="bg-gradient-to-br from-blue-800 to-cyan-600"
  ...>
</app-page-header>
```

### Sizing Options

**Compact Mode:**
```html
<!-- Smaller stats cards -->
<app-stats-cards [compact]="true" ...></app-stats-cards>

<!-- Smaller header -->
<app-page-header [compact]="true" ...></app-page-header>
```

---

## 🐛 Troubleshooting

**Filters not working?**
- Ensure `filterChange` event is handled
- Check that filter field IDs match your data model

**Pagination jumping around?**
- Reset `currentPage` to 1 when filters change
- Validate `totalItems` is updated correctly

**Stats not updating?**
- Use getters for computed values
- Ensure change detection is triggered

**Dark mode issues?**
- All components use `dark:` prefix for dark mode
- Ensure parent has proper theme class

---

## 🚀 Quick Migration Checklist

Migrating existing pages? Follow this checklist:

- [ ] Install all 4 component files in `shared/` folder
- [ ] Import components in your page module
- [ ] Replace existing header with `<app-page-header>`
- [ ] Convert filter logic to `FilterField[]` array
- [ ] Replace pagination with `<app-pagination>`
- [ ] Convert stats to `StatCard[]` array
- [ ] Test on mobile devices
- [ ] Test in dark mode
- [ ] Verify all events are handled

---

## 📚 Additional Resources

- [Angular Material Documentation](https://material.angular.io/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- Component source code includes detailed comments
- Check individual component files for advanced options

---

**Ready to build consistent, professional pages across your entire application!** 🎉
