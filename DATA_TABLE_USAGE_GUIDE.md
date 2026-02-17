# Data Table Component - Usage Guide

## Overview
The `DataTableComponent` is a fully reusable, feature-rich table component that can be used across your Angular application. It supports custom cell templates, row actions, sorting, empty states, and more.

## Features
- ✅ Custom cell templates for flexible rendering
- ✅ Row actions with dropdown menu
- ✅ Conditional action visibility and disabled states
- ✅ Loading state with spinner
- ✅ Empty state with custom message and action
- ✅ Responsive column hiding
- ✅ Sortable columns
- ✅ Hover effects and striped rows
- ✅ Dark mode support
- ✅ TypeScript type safety

## Installation

### 1. Import the Component
```typescript
import { 
  DataTableComponent, 
  TableColumn, 
  TableAction, 
  TableHeader, 
  TableEmptyState 
} from 'app/shared/data-table/data-table.component';

@Component({
  // ...
  imports: [
    DataTableComponent,
    // ... other imports
  ],
})
export class YourComponent {}
```

## Basic Usage

### Example 1: Simple Table with Default Cells

```typescript
// your-component.ts
export class StudentsComponent {
  columns: TableColumn[] = [
    { id: 'name', label: 'Name', sortable: true },
    { id: 'email', label: 'Email' },
    { id: 'class', label: 'Class', align: 'center' },
    { id: 'grade', label: 'Grade', align: 'right' },
  ];

  data = [
    { id: 1, name: 'John Doe', email: 'john@example.com', class: '10A', grade: 'A' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', class: '10B', grade: 'B+' },
  ];

  actions: TableAction[] = [
    {
      id: 'edit',
      label: 'Edit',
      icon: 'edit',
      color: 'blue',
      handler: (row) => this.editStudent(row),
    },
    {
      id: 'delete',
      label: 'Delete',
      icon: 'delete',
      color: 'red',
      handler: (row) => this.deleteStudent(row),
    },
  ];

  header: TableHeader = {
    title: 'Students List',
    subtitle: '50 students found',
    icon: 'school',
  };

  emptyState: TableEmptyState = {
    icon: 'person_search',
    message: 'No students found',
    description: 'Try adjusting your filters',
  };
}
```

```html
<!-- your-component.html -->
<app-data-table
  [columns]="columns"
  [data]="data"
  [actions]="actions"
  [header]="header"
  [emptyState]="emptyState">
</app-data-table>
```

### Example 2: Table with Custom Cell Templates

```typescript
// your-component.ts
import { TemplateRef, ViewChild } from '@angular/core';

export class ProductsComponent implements AfterViewInit {
  @ViewChild('priceCell') priceCellTemplate!: TemplateRef<any>;
  @ViewChild('statusCell') statusCellTemplate!: TemplateRef<any>;
  @ViewChild('imageCell') imageCellTemplate!: TemplateRef<any>;

  columns: TableColumn[] = [
    { id: 'image', label: 'Image', align: 'center' },
    { id: 'name', label: 'Product Name' },
    { id: 'price', label: 'Price', align: 'right' },
    { id: 'status', label: 'Status', align: 'center' },
  ];

  cellTemplates: { [key: string]: TemplateRef<any> } = {};

  ngAfterViewInit() {
    this.cellTemplates = {
      'image': this.imageCellTemplate,
      'price': this.priceCellTemplate,
      'status': this.statusCellTemplate,
    };
  }

  products = [
    { 
      id: 1, 
      name: 'Laptop', 
      price: 999.99, 
      status: 'in_stock',
      imageUrl: '/assets/laptop.jpg' 
    },
  ];
}
```

```html
<!-- your-component.html -->
<app-data-table
  [columns]="columns"
  [data]="products"
  [cellTemplates]="cellTemplates">
</app-data-table>

<!-- Image Cell Template -->
<ng-template #imageCell let-row>
  <img [src]="row.imageUrl" 
       [alt]="row.name" 
       class="w-12 h-12 rounded-lg object-cover" />
</ng-template>

<!-- Price Cell Template -->
<ng-template #priceCell let-row>
  <span class="text-lg font-bold text-green-600">
    ${{ row.price.toFixed(2) }}
  </span>
</ng-template>

<!-- Status Cell Template -->
<ng-template #statusCell let-row>
  <span class="px-3 py-1 rounded-full text-xs font-semibold"
    [ngClass]="{
      'bg-green-100 text-green-700': row.status === 'in_stock',
      'bg-red-100 text-red-700': row.status === 'out_of_stock'
    }">
    {{ row.status === 'in_stock' ? 'In Stock' : 'Out of Stock' }}
  </span>
</ng-template>
```

### Example 3: Conditional Actions

```typescript
export class OrdersComponent {
  actions: TableAction[] = [
    {
      id: 'view',
      label: 'View Details',
      icon: 'visibility',
      color: 'blue',
      handler: (order) => this.viewOrder(order),
    },
    {
      id: 'approve',
      label: 'Approve',
      icon: 'check_circle',
      color: 'green',
      visible: (order) => order.status === 'pending',
      handler: (order) => this.approveOrder(order),
    },
    {
      id: 'reject',
      label: 'Reject',
      icon: 'cancel',
      color: 'red',
      visible: (order) => order.status === 'pending',
      divider: true,
      handler: (order) => this.rejectOrder(order),
    },
    {
      id: 'refund',
      label: 'Refund',
      icon: 'payment',
      color: 'amber',
      visible: (order) => order.status === 'completed',
      disabled: (order) => order.refunded,
      handler: (order) => this.refundOrder(order),
    },
  ];
}
```

### Example 4: Responsive Columns

```typescript
columns: TableColumn[] = [
  { 
    id: 'name', 
    label: 'Name',
    // Always visible
  },
  { 
    id: 'email', 
    label: 'Email',
    hideOnMobile: true,  // Hidden on mobile, visible on tablet+
  },
  { 
    id: 'phone', 
    label: 'Phone',
    hideOnTablet: true,  // Hidden on mobile and tablet, visible on desktop+
  },
  { 
    id: 'status', 
    label: 'Status',
    align: 'center',
    // Always visible
  },
];
```

## API Reference

### Inputs

| Input | Type | Default | Description |
|-------|------|---------|-------------|
| `columns` | `TableColumn[]` | `[]` | Column definitions |
| `data` | `T[]` | `[]` | Array of data to display |
| `actions` | `TableAction[]` | `[]` | Row action definitions |
| `loading` | `boolean` | `false` | Loading state |
| `header` | `TableHeader?` | `undefined` | Table header configuration |
| `emptyState` | `TableEmptyState?` | `undefined` | Empty state configuration |
| `showActions` | `boolean` | `true` | Whether to show actions column |
| `cellTemplates` | `object` | `{}` | Map of column ID to template |
| `rowIdentifier` | `function` | `(row) => row.id` | Function to get unique row ID |
| `hoverEffect` | `boolean` | `true` | Enable hover effect on rows |
| `striped` | `boolean` | `false` | Enable striped rows |

### Outputs

| Output | Type | Description |
|--------|------|-------------|
| `rowClick` | `EventEmitter<T>` | Emitted when row is clicked |
| `columnHeaderClick` | `EventEmitter<{column, data}>` | Emitted when sortable column header is clicked |

### Interfaces

#### TableColumn<T>
```typescript
interface TableColumn<T = any> {
  id: string;                    // Unique identifier
  label: string;                 // Display label
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  hideOnMobile?: boolean;
  hideOnTablet?: boolean;
  headerClass?: string;          // Custom CSS classes
  cellClass?: string;
}
```

#### TableAction<T>
```typescript
interface TableAction<T = any> {
  id: string;
  label: string;
  icon: string;                  // Material icon name
  color?: string;                // Tailwind color
  divider?: boolean;             // Show divider after
  visible?: (row: T) => boolean; // Conditional visibility
  disabled?: (row: T) => boolean;// Conditional disable
  handler: (row: T) => void;     // Click handler
}
```

#### TableHeader
```typescript
interface TableHeader {
  title: string;
  subtitle?: string;
  icon?: string;
  iconGradient?: string;         // Tailwind gradient classes
}
```

#### TableEmptyState
```typescript
interface TableEmptyState {
  icon: string;
  message: string;
  description?: string;
  action?: {
    label: string;
    icon?: string;
    handler: () => void;
  };
}
```

## Advanced Examples

### Example 5: Students Table (Complete)

```typescript
// students.component.ts
import { Component, TemplateRef, ViewChild } from '@angular/core';
import { DataTableComponent, TableColumn, TableAction } from 'app/shared/data-table/data-table.component';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [DataTableComponent, CommonModule, MatIconModule],
  templateUrl: './students.component.html',
})
export class StudentsComponent implements AfterViewInit {
  @ViewChild('studentCell') studentCellTemplate!: TemplateRef<any>;
  @ViewChild('gradeCell') gradeCellTemplate!: TemplateRef<any>;
  @ViewChild('attendanceCell') attendanceCellTemplate!: TemplateRef<any>;

  columns: TableColumn[] = [
    { id: 'student', label: 'Student', sortable: true },
    { id: 'class', label: 'Class', align: 'center', hideOnMobile: true },
    { id: 'grade', label: 'Grade', align: 'center' },
    { id: 'attendance', label: 'Attendance', align: 'center', hideOnTablet: true },
  ];

  actions: TableAction[] = [
    {
      id: 'view',
      label: 'View Profile',
      icon: 'person',
      color: 'blue',
      handler: (student) => this.viewProfile(student),
    },
    {
      id: 'edit',
      label: 'Edit',
      icon: 'edit',
      color: 'violet',
      handler: (student) => this.editStudent(student),
    },
    {
      id: 'promote',
      label: 'Promote',
      icon: 'arrow_upward',
      color: 'green',
      visible: (student) => !student.graduated,
      divider: true,
      handler: (student) => this.promoteStudent(student),
    },
    {
      id: 'delete',
      label: 'Delete',
      icon: 'delete',
      color: 'red',
      handler: (student) => this.deleteStudent(student),
    },
  ];

  cellTemplates: { [key: string]: TemplateRef<any> } = {};

  students = [
    {
      id: 1,
      name: 'Alice Johnson',
      avatar: '/assets/alice.jpg',
      admissionNumber: 'ADM001',
      class: '10A',
      grade: 'A',
      attendance: 95,
      graduated: false,
    },
    // ... more students
  ];

  ngAfterViewInit() {
    this.cellTemplates = {
      'student': this.studentCellTemplate,
      'grade': this.gradeCellTemplate,
      'attendance': this.attendanceCellTemplate,
    };
  }

  viewProfile(student: any) {
    console.log('View profile:', student);
  }

  editStudent(student: any) {
    console.log('Edit student:', student);
  }

  promoteStudent(student: any) {
    console.log('Promote student:', student);
  }

  deleteStudent(student: any) {
    console.log('Delete student:', student);
  }
}
```

```html
<!-- students.component.html -->
<app-data-table
  [columns]="columns"
  [data]="students"
  [actions]="actions"
  [cellTemplates]="cellTemplates"
  [header]="{
    title: 'Students',
    subtitle: students.length + ' students enrolled',
    icon: 'school'
  }"
  [emptyState]="{
    icon: 'person_search',
    message: 'No students found',
    description: 'Add your first student to get started',
    action: {
      label: 'Add Student',
      icon: 'person_add',
      handler: addStudent
    }
  }">
</app-data-table>

<!-- Student Cell -->
<ng-template #studentCell let-row>
  <div class="flex items-center gap-3">
    <img [src]="row.avatar" 
         [alt]="row.name"
         class="w-10 h-10 rounded-full object-cover" />
    <div>
      <p class="text-sm font-semibold text-gray-900 dark:text-white">
        {{ row.name }}
      </p>
      <p class="text-xs text-gray-500">{{ row.admissionNumber }}</p>
    </div>
  </div>
</ng-template>

<!-- Grade Cell -->
<ng-template #gradeCell let-row>
  <span class="px-3 py-1 rounded-full text-xs font-bold"
    [ngClass]="{
      'bg-green-100 text-green-700': row.grade === 'A',
      'bg-blue-100 text-blue-700': row.grade === 'B',
      'bg-yellow-100 text-yellow-700': row.grade === 'C',
      'bg-red-100 text-red-700': row.grade === 'F'
    }">
    {{ row.grade }}
  </span>
</ng-template>

<!-- Attendance Cell -->
<ng-template #attendanceCell let-row>
  <div class="flex items-center gap-2">
    <div class="w-16 bg-gray-200 rounded-full h-2">
      <div class="bg-blue-600 h-2 rounded-full" 
           [style.width.%]="row.attendance"></div>
    </div>
    <span class="text-sm font-semibold">{{ row.attendance }}%</span>
  </div>
</ng-template>
```

## Tips & Best Practices

1. **Use ViewChild for Templates**: Always use `@ViewChild` for template references and set them in `ngAfterViewInit`.

2. **Type Safety**: Use generics for type safety:
   ```typescript
   columns: TableColumn<Student>[] = [...];
   actions: TableAction<Student>[] = [...];
   ```

3. **Performance**: Use `trackBy` for large datasets (automatically handled by the component using `rowIdentifier`).

4. **Responsive Design**: Use `hideOnMobile` and `hideOnTablet` to optimize for different screen sizes.

5. **Action Visibility**: Use the `visible` function to conditionally show actions based on row data.

6. **Color Consistency**: Stick to the predefined color scheme: `blue`, `violet`, `purple`, `green`, `amber`, `red`, `indigo`.

## File Structure

```
app/shared/data-table/
├── data-table.component.ts      # Component logic
├── data-table.component.html    # Component template
└── README.md                     # This file
```

## Migration from Old Table

Replace this:
```html
<table class="w-full">
  <thead>...</thead>
  <tbody>...</tbody>
</table>
```

With this:
```html
<app-data-table
  [columns]="columns"
  [data]="data"
  [actions]="actions">
</app-data-table>
```

## Support

For issues or questions, please contact the development team.
