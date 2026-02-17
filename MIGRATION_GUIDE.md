# Migration Guide: MatSnackBar to AlertService

## Quick Reference

### Before (MatSnackBar)
```typescript
import { MatSnackBar } from '@angular/material/snack-bar';

constructor(private snackBar: MatSnackBar) {}

// Success
this.snackBar.open('Success!', 'Close', {
  duration: 3000,
  panelClass: ['bg-green-600', 'text-white']
});

// Error
this.snackBar.open('Error occurred', 'Close', {
  duration: 5000,
  panelClass: ['bg-red-600', 'text-white']
});
```

### After (AlertService)
```typescript
import { AlertService } from 'app/shared/components/alert/alert.service';

constructor(private alertService: AlertService) {}

// Success
this.alertService.success('Success!', 'Operation Complete');

// Error
this.alertService.error('Error occurred', 'Error');
```

## Step-by-Step Migration

### 1. Remove MatSnackBar Imports
```typescript
// ❌ Remove these
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

// ✅ Add this
import { AlertService } from 'app/shared/components/alert/alert.service';
```

### 2. Remove MatSnackBarModule from Imports
```typescript
@Component({
  standalone: true,
  imports: [
    CommonModule,
    // ❌ Remove MatSnackBarModule
    // MatSnackBarModule,
    // ... other imports
  ]
})
```

### 3. Update Constructor
```typescript
constructor(
  // ❌ Remove MatSnackBar
  // private snackBar: MatSnackBar,
  
  // ✅ Add AlertService
  private alertService: AlertService,
  
  // ... other services
) {}
```

### 4. Replace All SnackBar Calls

#### Success Messages
```typescript
// ❌ Before
this.snackBar.open('Data saved successfully', 'Close', {
  duration: 3000,
  panelClass: ['bg-green-600', 'text-white']
});

// ✅ After
this.alertService.success('Data saved successfully', 'Success');
```

#### Error Messages
```typescript
// ❌ Before
this.snackBar.open('Failed to save data', 'Close', {
  duration: 5000,
  panelClass: ['bg-red-600', 'text-white']
});

// ✅ After
this.alertService.error('Failed to save data', 'Error');
```

#### Warning Messages
```typescript
// ❌ Before
this.snackBar.open('Please review your input', 'Close', {
  duration: 4000,
  panelClass: ['bg-amber-600', 'text-white']
});

// ✅ After
this.alertService.warning('Please review your input', 'Warning');
```

#### Info Messages
```typescript
// ❌ Before
this.snackBar.open('Data has been loaded', 'Close', {
  duration: 3000,
  panelClass: ['bg-blue-600', 'text-white']
});

// ✅ After
this.alertService.info('Data has been loaded', 'Information');
```

## Common Patterns

### Pattern 1: HTTP Success Response
```typescript
// ❌ Before
this.service.save(data).subscribe({
  next: (res) => {
    if (res.success) {
      this.snackBar.open(
        res.message || 'Saved successfully', 
        'Close', 
        { duration: 3000, panelClass: ['bg-green-600', 'text-white'] }
      );
    }
  }
});

// ✅ After
this.service.save(data).subscribe({
  next: (res) => {
    if (res.success) {
      this.alertService.success(
        res.message || 'Saved successfully',
        'Success'
      );
    }
  }
});
```

### Pattern 2: HTTP Error Response
```typescript
// ❌ Before
this.service.save(data).subscribe({
  error: (err) => {
    this.snackBar.open(
      err?.error?.message || 'An error occurred',
      'Close',
      { duration: 5000, panelClass: ['bg-red-600', 'text-white'] }
    );
  }
});

// ✅ After
this.service.save(data).subscribe({
  error: (err) => {
    this.alertService.error(
      err?.error?.message || 'An error occurred',
      'Error'
    );
  }
});
```

### Pattern 3: Validation Errors
```typescript
// ❌ Before
if (this.form.invalid) {
  this.snackBar.open(
    'Please fix all errors before saving',
    'Close',
    { duration: 5000, panelClass: ['bg-red-600', 'text-white'] }
  );
  return;
}

// ✅ After
if (this.form.invalid) {
  this.alertService.error(
    'Please fix all errors before saving',
    'Validation Error'
  );
  return;
}
```

### Pattern 4: Confirmation Dialogs
```typescript
// ❌ Before (using separate confirmation dialog)
const dialogRef = this.dialog.open(ConfirmDialogComponent);
dialogRef.afterClosed().subscribe(result => {
  if (result) {
    this.deleteItem();
  }
});

// ✅ After (using AlertService confirm)
this.alertService.confirm(
  'Are you sure you want to delete this item?',
  () => this.deleteItem(),
  () => console.log('Cancelled'),
  'Delete Confirmation',
  'Delete',
  'Cancel'
);
```

## Complete Component Example

### Before (with MatSnackBar)
```typescript
import { Component } from '@angular/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [CommonModule, MatSnackBarModule],
  template: `...`
})
export class ExampleComponent {
  constructor(
    private snackBar: MatSnackBar,
    private service: DataService
  ) {}

  save() {
    if (this.form.invalid) {
      this.snackBar.open('Form is invalid', 'Close', {
        duration: 5000,
        panelClass: ['bg-red-600', 'text-white']
      });
      return;
    }

    this.service.save(this.data).subscribe({
      next: (res) => {
        this.snackBar.open('Saved successfully!', 'Close', {
          duration: 3000,
          panelClass: ['bg-green-600', 'text-white']
        });
      },
      error: (err) => {
        this.snackBar.open('Failed to save', 'Close', {
          duration: 5000,
          panelClass: ['bg-red-600', 'text-white']
        });
      }
    });
  }
}
```

### After (with AlertService)
```typescript
import { Component } from '@angular/core';
import { AlertService } from 'app/shared/components/alert/alert.service';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [CommonModule],
  template: `...`
})
export class ExampleComponent {
  constructor(
    private alertService: AlertService,
    private service: DataService
  ) {}

  save() {
    if (this.form.invalid) {
      this.alertService.error('Form is invalid', 'Validation Error');
      return;
    }

    this.service.save(this.data).subscribe({
      next: (res) => {
        this.alertService.success('Saved successfully!', 'Success');
      },
      error: (err) => {
        this.alertService.error('Failed to save', 'Error');
      }
    });
  }
}
```

## Advanced Usage

### Custom Duration
```typescript
// Short duration for quick info
this.alertService.info('Loading...', 'Please Wait', 2000);

// Longer duration for important errors
this.alertService.error('Critical error occurred', 'Error', 10000);

// No auto-dismiss (set duration to 0 or very high number)
this.alertService.warning('Action required', 'Important', 300000);
```

### Multiple Alerts
```typescript
// Show multiple alerts in sequence
this.alertService.success('Step 1 completed');
setTimeout(() => {
  this.alertService.info('Processing step 2...');
}, 500);
setTimeout(() => {
  this.alertService.success('All steps completed!');
}, 1500);
```

### Complex Confirmation
```typescript
deleteMultiple(items: any[]) {
  this.alertService.confirm(
    `Delete ${items.length} items? This action cannot be undone.`,
    () => {
      // User confirmed
      this.service.deleteMultiple(items).subscribe({
        next: () => {
          this.alertService.success(
            `${items.length} items deleted successfully`,
            'Deleted'
          );
          this.refreshList();
        },
        error: (err) => {
          this.alertService.error(
            'Failed to delete some items',
            'Deletion Error'
          );
        }
      });
    },
    () => {
      // User cancelled
      this.alertService.info('Deletion cancelled', 'Cancelled', 2000);
    },
    'Bulk Delete',
    `Delete ${items.length} Items`,
    'Cancel'
  );
}
```

## Benefits of Migration

✅ **Better UX**: Alerts appear in top-right corner, less intrusive
✅ **Consistent Design**: Modern gradient styling matching Fuse template
✅ **More Features**: Built-in confirmation dialogs
✅ **Animations**: Smooth slide-in/out animations
✅ **Stackable**: Multiple alerts can be shown simultaneously
✅ **Dark Mode**: Automatic dark mode support
✅ **Customizable**: Easy to customize colors, position, duration
✅ **Type Safety**: Better TypeScript typing

## Troubleshooting

### Issue: Alerts not showing
**Solution**: Make sure `<app-alert></app-alert>` is added to your main layout template

### Issue: Icons not displaying
**Solution**: Verify Material Icons are configured in your Fuse template

### Issue: Want different positioning
**Solution**: Modify `.alert-container` in `alert.component.scss`

## Migration Checklist

- [ ] Add AlertService to your app
- [ ] Add `<app-alert></app-alert>` to main layout
- [ ] Replace all MatSnackBar imports with AlertService
- [ ] Remove MatSnackBarModule from component imports
- [ ] Update constructor to inject AlertService
- [ ] Replace `.snackBar.open()` with appropriate alert method
- [ ] Test all alert flows (success, error, warning, info)
- [ ] Update confirmation dialogs to use `alertService.confirm()`
- [ ] Remove unused MatSnackBar references
- [ ] Test in both light and dark modes

## Performance Notes

- AlertService uses RxJS for efficient state management
- Alerts are automatically cleaned up when dismissed
- No memory leaks - proper subscription handling
- Animations are hardware-accelerated for smooth performance
