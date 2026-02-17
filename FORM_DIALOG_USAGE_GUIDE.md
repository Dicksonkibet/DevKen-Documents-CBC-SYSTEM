# Form Dialog Component - Usage Guide

## Overview
The `FormDialogComponent` is a fully reusable dialog/modal component for creating and editing entities. It provides a consistent UI pattern with tabs, photo upload, validation, and responsive design.

## Features
- ✅ Tabbed interface with error indicators
- ✅ Photo upload with preview
- ✅ Form validation with error messages
- ✅ Loading states
- ✅ Responsive design
- ✅ Dark mode support
- ✅ Customizable header, footer, and tabs
- ✅ Template-based content
- ✅ TypeScript type safety

## Installation

### 1. File Structure
```
app/shared/form-dialog/
├── form-dialog.component.ts      # Component logic
├── form-dialog.component.html    # Component template
└── README.md                      # This file
```

### 2. Import the Component
```typescript
import { 
  FormDialogComponent, 
  DialogHeader, 
  DialogTab, 
  PhotoUploadConfig, 
  DialogFooter 
} from 'app/shared/form-dialog/form-dialog.component';

@Component({
  imports: [
    FormDialogComponent,
    // ... other imports
  ],
})
export class YourDialogComponent {}
```

## Basic Usage

### Example 1: Simple Create/Edit Dialog

```typescript
// student-dialog.component.ts
import { Component, OnInit, ViewChild, TemplateRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { 
  FormDialogComponent, 
  DialogHeader, 
  DialogTab, 
  DialogFooter 
} from 'app/shared/form-dialog/form-dialog.component';

@Component({
  selector: 'app-student-dialog',
  standalone: true,
  imports: [FormDialogComponent, /* ... */],
  templateUrl: './student-dialog.component.html',
})
export class StudentDialogComponent implements OnInit {
  @ViewChild('basicInfoTab') basicInfoTemplate!: TemplateRef<any>;
  @ViewChild('contactTab') contactTemplate!: TemplateRef<any>;

  form!: FormGroup;
  formSubmitted = false;
  activeTab = 0;

  dialogHeader: DialogHeader = {
    title: 'Add New Student',
    subtitle: 'Fill in student details',
    icon: 'person_add',
  };

  dialogTabs: DialogTab[] = [
    { 
      id: 'basic', 
      label: 'Basic Info', 
      icon: 'person',
      fields: ['firstName', 'lastName', 'admissionNumber']
    },
    { 
      id: 'contact', 
      label: 'Contact', 
      icon: 'contacts',
      fields: ['email', 'phone']
    },
  ];

  footerConfig: DialogFooter = {
    cancelText: 'Cancel',
    submitText: 'Create Student',
    submitIcon: 'add',
    loading: false,
  };

  tabTemplates: { [key: string]: TemplateRef<any> } = {};

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<StudentDialogComponent>,
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      admissionNumber: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
    });
  }

  ngAfterViewInit(): void {
    this.tabTemplates = {
      'basic': this.basicInfoTemplate,
      'contact': this.contactTemplate,
    };
  }

  onSubmit(): void {
    this.formSubmitted = true;
    if (this.form.invalid) return;
    
    this.dialogRef.close(this.form.value);
  }

  onCancel(): void {
    this.dialogRef.close(null);
  }
}
```

```html
<!-- student-dialog.component.html -->
<app-form-dialog
  [header]="dialogHeader"
  [tabs]="dialogTabs"
  [form]="form"
  [activeTab]="activeTab"
  [footer]="footerConfig"
  [tabTemplates]="tabTemplates"
  [formSubmitted]="formSubmitted"
  (cancel)="onCancel()"
  (submit)="onSubmit()">
</app-form-dialog>

<!-- Tab Templates -->
<ng-template #basicInfoTab>
  <mat-form-field class="w-full" appearance="outline">
    <mat-label>First Name</mat-label>
    <input matInput formControlName="firstName" />
  </mat-form-field>

  <mat-form-field class="w-full" appearance="outline">
    <mat-label>Last Name</mat-label>
    <input matInput formControlName="lastName" />
  </mat-form-field>

  <mat-form-field class="w-full md:col-span-2" appearance="outline">
    <mat-label>Admission Number</mat-label>
    <input matInput formControlName="admissionNumber" />
  </mat-form-field>
</ng-template>

<ng-template #contactTab>
  <mat-form-field class="w-full" appearance="outline">
    <mat-label>Email</mat-label>
    <input matInput type="email" formControlName="email" />
  </mat-form-field>

  <mat-form-field class="w-full" appearance="outline">
    <mat-label>Phone</mat-label>
    <input matInput formControlName="phone" />
  </mat-form-field>
</ng-template>
```

### Example 2: Dialog with Photo Upload

```typescript
export class EmployeeDialogComponent {
  photoPreview: string | null = null;
  selectedPhotoFile: File | null = null;

  photoConfig: PhotoUploadConfig = {
    enabled: true,
    photoUrl: '',
    preview: null,
    label: 'Employee Photo',
    description: 'JPG, PNG or WebP · Max 2 MB',
    buttonText: 'Upload Photo',
    onChange: (file) => this.onPhotoSelected(file),
    onRemove: () => this.removePhoto(),
  };

  onPhotoSelected(file: File): void {
    this.selectedPhotoFile = file;
    
    const reader = new FileReader();
    reader.onload = () => {
      this.photoPreview = reader.result as string;
      this.photoConfig = {
        ...this.photoConfig,
        preview: this.photoPreview,
      };
    };
    reader.readAsDataURL(file);
  }

  removePhoto(): void {
    this.photoPreview = null;
    this.selectedPhotoFile = null;
    this.photoConfig = {
      ...this.photoConfig,
      photoUrl: '',
      preview: null,
    };
  }
}
```

```html
<app-form-dialog
  [photoConfig]="photoConfig"
  ...>
</app-form-dialog>
```

### Example 3: Edit Mode Dialog

```typescript
export class EditStudentDialogComponent implements OnInit {
  @Inject(MAT_DIALOG_DATA) public data: { student: Student };

  ngOnInit(): void {
    // Configure for edit mode
    this.dialogHeader = {
      title: 'Edit Student',
      subtitle: 'Update student information',
      icon: 'edit',
    };

    this.footerConfig = {
      submitText: 'Save Changes',
      submitIcon: 'save',
    };

    // Patch form with existing data
    this.form.patchValue(this.data.student);
  }
}
```

### Example 4: Loading State

```typescript
export class CreateCourseDialogComponent {
  isLoading = false;

  get footerConfig(): DialogFooter {
    return {
      cancelText: 'Cancel',
      submitText: 'Create Course',
      submitIcon: 'add',
      loading: this.isLoading,
      loadingText: 'Creating...',
    };
  }

  async onSubmit(): Promise<void> {
    this.formSubmitted = true;
    if (this.form.invalid) return;

    this.isLoading = true;
    try {
      await this.courseService.create(this.form.value);
      this.dialogRef.close(true);
    } catch (error) {
      console.error(error);
    } finally {
      this.isLoading = false;
    }
  }
}
```

## API Reference

### Inputs

| Input | Type | Default | Description |
|-------|------|---------|-------------|
| `header` | `DialogHeader` | Required | Dialog header configuration |
| `tabs` | `DialogTab[]` | `[]` | Tab definitions |
| `form` | `FormGroup` | Required | Reactive form group |
| `activeTab` | `number` | `0` | Currently active tab index |
| `photoConfig` | `PhotoUploadConfig?` | `undefined` | Photo upload configuration |
| `footer` | `DialogFooter` | Default config | Footer configuration |
| `tabTemplates` | `object` | `{}` | Map of tab ID to template |
| `formSubmitted` | `boolean` | `false` | Whether form has been submitted |
| `showTabErrors` | `boolean` | `true` | Show error indicators on tabs |
| `containerClass` | `string` | `''` | Custom CSS classes |
| `maxHeight` | `string` | `'max-h-screen'` | Maximum dialog height |

### Outputs

| Output | Type | Description |
|--------|------|-------------|
| `tabChange` | `EventEmitter<number>` | Emitted when tab changes |
| `cancel` | `EventEmitter<void>` | Emitted on cancel |
| `submit` | `EventEmitter<void>` | Emitted on submit |
| `photoSelected` | `EventEmitter<File>` | Emitted when photo selected |
| `photoRemoved` | `EventEmitter<void>` | Emitted when photo removed |

### Interfaces

#### DialogHeader
```typescript
interface DialogHeader {
  title: string;              // Required
  subtitle?: string;          // Optional description
  icon?: string;              // Material icon name
  gradient?: string;          // Custom gradient classes
}
```

#### DialogTab
```typescript
interface DialogTab {
  id: string;                 // Unique identifier
  label: string;              // Display label
  icon: string;               // Material icon name
  fields?: string[];          // Form fields for validation
}
```

#### PhotoUploadConfig
```typescript
interface PhotoUploadConfig {
  enabled: boolean;           // Whether to show photo upload
  photoUrl?: string;          // Current photo URL
  preview?: string;           // Preview of selected photo
  label?: string;             // Label text
  description?: string;       // Description text
  buttonText?: string;        // Button text
  onChange?: (file: File) => void;
  onRemove?: () => void;
}
```

#### DialogFooter
```typescript
interface DialogFooter {
  cancelText?: string;        // Cancel button text
  submitText?: string;        // Submit button text
  submitIcon?: string;        // Submit button icon
  loading?: boolean;          // Loading state
  loadingText?: string;       // Loading text
  showError?: boolean;        // Show error message
  errorMessage?: string;      // Custom error message
}
```

## Advanced Examples

### Example 5: Multi-Step Validation

```typescript
export class ComplexFormDialogComponent {
  dialogTabs: DialogTab[] = [
    { 
      id: 'step1', 
      label: 'Basic Info', 
      icon: 'person',
      fields: ['name', 'email', 'phone'] // Required fields
    },
    { 
      id: 'step2', 
      label: 'Address', 
      icon: 'location_on',
      fields: ['street', 'city', 'zipCode']
    },
    { 
      id: 'step3', 
      label: 'Preferences', 
      icon: 'settings',
      fields: [] // No required fields
    },
  ];

  onSubmit(): void {
    this.formSubmitted = true;
    
    if (this.form.invalid) {
      // Automatically jump to first tab with errors
      for (let i = 0; i < this.dialogTabs.length; i++) {
        const tab = this.dialogTabs[i];
        if (tab.fields?.some(f => this.form.get(f)?.invalid)) {
          this.activeTab = i;
          break;
        }
      }
      return;
    }

    // Submit form
    this.dialogRef.close(this.form.value);
  }
}
```

### Example 6: Custom Header Gradient

```typescript
dialogHeader: DialogHeader = {
  title: 'Add New Course',
  subtitle: 'Course information',
  icon: 'school',
  gradient: 'bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600',
};
```

### Example 7: Dynamic Form Fields

```typescript
export class DynamicDialogComponent {
  selectedType = 'student';

  dialogTabs: DialogTab[] = [];

  ngOnInit(): void {
    // Update tabs based on type
    if (this.selectedType === 'student') {
      this.dialogTabs = [
        { id: 'basic', label: 'Student Info', icon: 'person' },
        { id: 'academic', label: 'Academic', icon: 'school' },
      ];
    } else {
      this.dialogTabs = [
        { id: 'basic', label: 'Teacher Info', icon: 'person' },
        { id: 'professional', label: 'Professional', icon: 'work' },
      ];
    }
  }
}
```

## Best Practices

### 1. Template Setup
Always use `@ViewChild` and set templates in `ngAfterViewInit`:

```typescript
@ViewChild('tab1') tab1Template!: TemplateRef<any>;

ngAfterViewInit(): void {
  this.tabTemplates = {
    'tab1': this.tab1Template,
  };
}
```

### 2. Validation
Define required fields in tab configuration:

```typescript
{ 
  id: 'personal', 
  fields: ['firstName', 'lastName', 'email'] 
}
```

### 3. Photo Upload
Always update the config object when photo changes:

```typescript
onPhotoSelected(file: File): void {
  this.photoConfig = {
    ...this.photoConfig,  // Spread existing config
    preview: newPreview,   // Update preview
  };
}
```

### 4. Loading States
Use reactive properties for loading states:

```typescript
get footerConfig(): DialogFooter {
  return {
    loading: this.isLoading,
    loadingText: 'Saving...',
  };
}
```

### 5. Form Grid Layout
Use the grid classes in templates:

```html
<ng-template #myTab>
  <!-- Single column -->
  <mat-form-field class="w-full">...</mat-form-field>
  
  <!-- Span 2 columns on desktop -->
  <mat-form-field class="w-full md:col-span-2">...</mat-form-field>
</ng-template>
```

## Common Use Cases

### Teachers Management
See `create-edit-teacher-dialog.component.ts` for complete example with:
- 3 tabs (Personal, Contact, Professional)
- Photo upload
- Enums from service
- Date pickers
- Toggle switches

### Students Management
```typescript
dialogTabs: DialogTab[] = [
  { id: 'personal', label: 'Personal', icon: 'person' },
  { id: 'guardian', label: 'Guardian', icon: 'family_restroom' },
  { id: 'academic', label: 'Academic', icon: 'school' },
];
```

### Courses/Classes
```typescript
dialogTabs: DialogTab[] = [
  { id: 'info', label: 'Course Info', icon: 'book' },
  { id: 'schedule', label: 'Schedule', icon: 'schedule' },
  { id: 'grading', label: 'Grading', icon: 'grade' },
];
```

## Migration from Old Dialogs

### Before:
```html
<div class="dialog-header">
  <h2>{{ title }}</h2>
  <button (click)="close()">X</button>
</div>
<form [formGroup]="form">
  <!-- Form fields -->
</form>
<div class="dialog-footer">
  <button (click)="cancel()">Cancel</button>
  <button (click)="save()">Save</button>
</div>
```

### After:
```html
<app-form-dialog
  [header]="{ title: 'My Dialog', icon: 'add' }"
  [form]="form"
  [tabTemplates]="templates"
  (cancel)="close()"
  (submit)="save()">
</app-form-dialog>

<ng-template #content>
  <!-- Form fields -->
</ng-template>
```

## Troubleshooting

**Issue**: Templates not rendering
- **Solution**: Make sure to set `tabTemplates` in `ngAfterViewInit`

**Issue**: Tab errors not showing
- **Solution**: Ensure `fields` array is set in `DialogTab` configuration

**Issue**: Photo not updating
- **Solution**: Always create a new `photoConfig` object (don't mutate)

**Issue**: Form validation not working
- **Solution**: Set `formSubmitted = true` before checking `form.invalid`

## Support

For issues or questions, please contact the development team or refer to the teacher dialog implementation as a reference.
