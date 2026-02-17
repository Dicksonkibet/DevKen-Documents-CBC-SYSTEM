# Page Header Component - Usage Guide

A reusable, compact header component with a beautiful gradient background that can be used across all pages in your Angular application.

## 📦 Component Files

- `page-header.component.ts` - TypeScript component logic
- `page-header.component.html` - HTML template
- `page-header.component.scss` - Optional styling extensions

## ✨ Features

- **Compact Design**: Reduced padding and spacing for a more standard header size
- **Beautiful Gradient**: Maintains the attractive gradient background with decorative blobs
- **Breadcrumb Navigation**: Support for breadcrumb trails
- **Flexible Actions**: Template-based action buttons
- **Optional Icon**: Display an icon alongside the title
- **Responsive**: Mobile-friendly layout that adapts to screen sizes
- **Customizable**: Override gradient colors and sizing

## 🚀 Basic Usage

### Step 1: Import the Component

```typescript
import { PageHeaderComponent, Breadcrumb } from './page-header.component';

@Component({
  selector: 'app-your-page',
  standalone: true,
  imports: [
    // ... other imports
    PageHeaderComponent,
  ],
  templateUrl: './your-page.component.html',
})
export class YourPageComponent {
  breadcrumbs: Breadcrumb[] = [
    { label: 'Dashboard', url: '/dashboard' },
    { label: 'Section', url: '/section' },
    { label: 'Current Page' }
  ];
}
```

### Step 2: Use in Template

```html
<app-page-header
  title="Page Title"
  description="Brief description of this page"
  icon="groups"
  [breadcrumbs]="breadcrumbs"
  [actionTemplate]="headerActions">
</app-page-header>

<!-- Define action buttons -->
<ng-template #headerActions>
  <button mat-flat-button color="primary" (click)="yourAction()">
    <mat-icon>add</mat-icon>
    <span class="ml-2">Add New</span>
  </button>
</ng-template>

<!-- Your page content with negative margin to overlap header -->
<div class="bg-card -mt-10 flex-auto rounded-t-2xl p-6 shadow">
  <!-- Content goes here -->
</div>
```

## 📋 Input Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `title` | `string` | `''` | Main page title (required) |
| `description` | `string` | `''` | Subtitle text below the title |
| `icon` | `string` | `''` | Material icon name to display before title |
| `breadcrumbs` | `Breadcrumb[]` | `[]` | Array of breadcrumb navigation items |
| `actionTemplate` | `TemplateRef` | `undefined` | Template for action buttons |
| `gradientClass` | `string` | `''` | Custom CSS class for different gradient |
| `compact` | `boolean` | `false` | Enable even more compact mode |

## 🎨 Examples

### Example 1: Teachers Management (from the original code)

```typescript
// Component
breadcrumbs: Breadcrumb[] = [
  { label: 'Dashboard', url: '/dashboard' },
  { label: 'Academic', url: '/academic' },
  { label: 'Teachers' }
];
```

```html
<!-- Template -->
<app-page-header
  title="Teachers Management"
  description="Manage all teaching staff across the school"
  icon="groups"
  [breadcrumbs]="breadcrumbs"
  [actionTemplate]="headerActions">
</app-page-header>

<ng-template #headerActions>
  <button mat-flat-button 
    class="bg-white text-indigo-700 hover:bg-yellow-200 font-bold" 
    (click)="openCreate()">
    <mat-icon>person_add</mat-icon>
    <span class="ml-2">Add Teacher</span>
  </button>
</ng-template>
```

### Example 2: Students Page

```typescript
// Component
breadcrumbs: Breadcrumb[] = [
  { label: 'Dashboard', url: '/dashboard' },
  { label: 'Academic', url: '/academic' },
  { label: 'Students' }
];
```

```html
<!-- Template -->
<app-page-header
  title="Students Management"
  description="Manage student information and enrollment"
  icon="school"
  [breadcrumbs]="breadcrumbs"
  [actionTemplate]="studentActions">
</app-page-header>

<ng-template #studentActions>
  <button mat-stroked-button (click)="exportStudents()">
    <mat-icon>download</mat-icon>
    <span class="ml-2">Export</span>
  </button>
  <button mat-flat-button color="primary" (click)="addStudent()">
    <mat-icon>person_add</mat-icon>
    <span class="ml-2">Add Student</span>
  </button>
</ng-template>
```

### Example 3: Simple Header (No Breadcrumbs or Actions)

```html
<app-page-header
  title="Dashboard"
  description="Welcome to your school management system">
</app-page-header>
```

### Example 4: Custom Gradient Colors

```html
<!-- Use one of the predefined gradients from SCSS -->
<app-page-header
  title="Finance Reports"
  description="View financial data and reports"
  icon="account_balance"
  gradientClass="gradient-green">
</app-page-header>
```

### Example 5: Ultra Compact Mode

```html
<app-page-header
  title="Settings"
  icon="settings"
  [compact]="true">
</app-page-header>
```

### Example 6: Multiple Action Buttons

```html
<ng-template #reportActions>
  <button mat-stroked-button (click)="printReport()">
    <mat-icon>print</mat-icon>
    <span class="ml-2">Print</span>
  </button>
  <button mat-stroked-button (click)="shareReport()">
    <mat-icon>share</mat-icon>
    <span class="ml-2">Share</span>
  </button>
  <button mat-flat-button color="primary" (click)="generateReport()">
    <mat-icon>add</mat-icon>
    <span class="ml-2">Generate New</span>
  </button>
</ng-template>
```

## 🎨 Custom Gradient Options

The SCSS file includes several predefined gradients:

```scss
.gradient-blue    // Blue to cyan
.gradient-green   // Emerald to teal
.gradient-orange  // Orange to yellow
.gradient-red     // Red to pink
```

You can also create your own:

```html
<app-page-header
  gradientClass="bg-gradient-to-br from-purple-800 via-pink-700 to-red-600"
  ...>
</app-page-header>
```

## 📐 Layout Integration

The header is designed to work with a negative margin on the content below:

```html
<div class="absolute inset-0 flex min-w-0 flex-col overflow-y-auto">
  <!-- Header -->
  <app-page-header ...></app-page-header>
  
  <!-- Content with negative margin to overlap -->
  <div class="bg-card -mt-10 flex-auto rounded-t-2xl p-6 shadow sm:p-10">
    <!-- Your page content -->
  </div>
</div>
```

The recommended negative margins are:
- `-mt-10` for standard header
- `-mt-8` for compact mode

## 🔄 Handling Breadcrumb Clicks

If you want to handle breadcrumb navigation programmatically:

```typescript
// Component
onBreadcrumbNavigate(breadcrumb: Breadcrumb): void {
  if (breadcrumb.url) {
    this.router.navigate([breadcrumb.url]);
  }
}
```

```html
<!-- Template -->
<app-page-header
  [breadcrumbs]="breadcrumbs"
  (breadcrumbClick)="onBreadcrumbNavigate($event)">
</app-page-header>
```

## ✅ Best Practices

1. **Always provide a title** - It's the most important element
2. **Keep descriptions concise** - One line is ideal
3. **Use relevant icons** - Choose Material icons that represent the page purpose
4. **Limit action buttons** - 1-3 buttons work best
5. **Keep breadcrumbs short** - 2-4 levels maximum
6. **Use consistent gradients** - Stick to one or two gradient styles across your app
7. **Test on mobile** - Ensure the header looks good on small screens

## 🎯 Migration from Old Header

Replace this old pattern:

```html
<!-- OLD -->
<div class="bg-gradient-to-br from-indigo-800 via-violet-700 to-purple-700 flex flex-0 flex-col p-6 pb-22 sm:flex-row sm:items-center sm:justify-between sm:px-10 sm:pb-28 sm:pt-12 relative overflow-hidden">
  <!-- ... lots of repeated code ... -->
</div>
```

With this new pattern:

```html
<!-- NEW -->
<app-page-header
  title="Your Title"
  description="Your description"
  [breadcrumbs]="breadcrumbs"
  [actionTemplate]="actions">
</app-page-header>
```

## 📏 Size Comparison

**Old Header:**
- Padding: `p-6 pb-22 sm:pb-28 sm:pt-12` (very large)
- Decorative blobs: Large (w-64, w-96, w-72)

**New Header:**
- Padding: `p-4 pb-12 sm:pb-14 sm:pt-6` (compact)
- Decorative blobs: Smaller (w-48, w-64, w-56)
- Height reduction: ~40% smaller

## 🐛 Troubleshooting

**Header looks too tall:**
- Ensure you're using the updated component files
- Check that you haven't added extra padding in parent elements

**Actions not showing:**
- Verify `actionTemplate` is correctly referenced with `#templateName`
- Ensure template is defined in the same component

**Breadcrumbs not visible:**
- Breadcrumbs are hidden on mobile by default (sm:flex)
- Ensure breadcrumbs array is not empty

**Icon not displaying:**
- Verify the icon name is valid Material Icon
- Check MatIconModule is imported

## 🚀 Ready to Use!

The component is production-ready and can be used throughout your application. Simply copy the three component files to your shared/common components directory and start using it!
