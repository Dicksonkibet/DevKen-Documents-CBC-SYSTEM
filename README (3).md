# Angular Fuse Alert System

A modern, reusable alert system for Angular applications using the Fuse template. Displays beautiful notifications in the top-right corner with support for success, error, warning, info, and confirmation dialogs.

## Features

✨ **5 Alert Types**: Success, Error, Warning, Info, and Confirm
🎨 **Modern Design**: Gradient accents, smooth animations, and glassmorphism effects
📱 **Responsive**: Works perfectly on mobile and desktop
🌙 **Dark Mode**: Automatic dark mode support
⚡ **Auto-dismiss**: Configurable auto-dismiss timers
🎭 **Animations**: Smooth slide-in and fade-out animations
♿ **Accessible**: ARIA labels and keyboard navigation support
🎯 **Position**: Fixed top-right corner (mobile adapts to full width)

## Installation

### 1. Add the Alert Module to your project

Copy all the alert files to your project:
- `alert.service.ts`
- `alert.component.ts`
- `alert.component.html`
- `alert.component.scss`
- `alert.module.ts`

### 2. Import the Alert Module

Add to your `app.module.ts` or main layout module:

```typescript
import { AlertModule } from './path-to-alert/alert.module';

@NgModule({
  imports: [
    // ... other imports
    AlertModule
  ]
})
export class AppModule { }
```

### 3. Add the Alert Component to your Layout

Add to your main layout template (e.g., `app.component.html` or layout component):

```html
<app-alert></app-alert>
```

### 4. Ensure Material Icons are Available

Make sure you have Material Icons configured in your `app.module.ts`:

```typescript
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';

constructor(
  private matIconRegistry: MatIconRegistry,
  private domSanitizer: DomSanitizer
) {
  // Fuse template should have this configured already
}
```

## Usage

### Basic Examples

#### Success Alert
```typescript
import { AlertService } from './path-to-alert/alert.service';

constructor(private alertService: AlertService) {}

// Simple success message
this.alertService.success('User created successfully!');

// With custom title and duration
this.alertService.success(
  'Your profile has been updated.',
  'Profile Updated',
  3000 // 3 seconds
);
```

#### Error Alert
```typescript
// Simple error message
this.alertService.error('Failed to save changes. Please try again.');

// With custom title
this.alertService.error(
  'Unable to connect to the server.',
  'Connection Error',
  5000
);
```

#### Warning Alert
```typescript
this.alertService.warning(
  'Your session will expire in 5 minutes.',
  'Session Expiring'
);
```

#### Info Alert
```typescript
this.alertService.info(
  'New features are available. Check out the changelog!',
  'What\'s New'
);
```

#### Confirmation Dialog
```typescript
this.alertService.confirm(
  'Are you sure you want to delete this item? This action cannot be undone.',
  () => {
    // Confirmed - execute delete
    this.deleteItem();
  },
  () => {
    // Cancelled (optional)
    console.log('User cancelled');
  },
  'Delete Item',
  'Delete',
  'Cancel'
);
```

### Real-World Examples

#### Form Submission
```typescript
submitForm() {
  this.http.post('/api/users', this.userForm.value)
    .subscribe({
      next: (response) => {
        this.alertService.success(
          'User has been created and notification email sent.',
          'Success'
        );
      },
      error: (error) => {
        this.alertService.error(
          error.message || 'An unexpected error occurred.',
          'Error Creating User'
        );
      }
    });
}
```

#### Delete Confirmation
```typescript
deleteUser(userId: string) {
  this.alertService.confirm(
    'This will permanently delete the user and all associated data.',
    () => {
      // User confirmed
      this.http.delete(`/api/users/${userId}`)
        .subscribe({
          next: () => {
            this.alertService.success('User deleted successfully');
            this.refreshUserList();
          },
          error: (error) => {
            this.alertService.error('Failed to delete user');
          }
        });
    },
    () => {
      // User cancelled
      this.alertService.info('Delete cancelled', 'Cancelled', 2000);
    },
    'Delete User',
    'Yes, Delete',
    'Cancel'
  );
}
```

#### File Upload Progress
```typescript
uploadFile(file: File) {
  const formData = new FormData();
  formData.append('file', file);

  this.alertService.info('Uploading file...', 'Please Wait');

  this.http.post('/api/upload', formData)
    .subscribe({
      next: (response) => {
        this.alertService.success(
          `${file.name} uploaded successfully!`,
          'Upload Complete'
        );
      },
      error: (error) => {
        this.alertService.error(
          'Upload failed. Please check your internet connection.',
          'Upload Error'
        );
      }
    });
}
```

#### Session Warning
```typescript
showSessionWarning() {
  this.alertService.warning(
    'Your session will expire in 2 minutes. Please save your work.',
    'Session Expiring Soon',
    120000 // Show for 2 minutes
  );
}
```

## API Reference

### AlertService Methods

#### `success(message: string, title?: string, duration?: number): void`
Display a success alert.
- **message**: The message to display
- **title**: Optional title (default: 'Success')
- **duration**: Auto-dismiss duration in ms (default: 5000)

#### `error(message: string, title?: string, duration?: number): void`
Display an error alert.
- **message**: The message to display
- **title**: Optional title (default: 'Error')
- **duration**: Auto-dismiss duration in ms (default: 7000)

#### `warning(message: string, title?: string, duration?: number): void`
Display a warning alert.
- **message**: The message to display
- **title**: Optional title (default: 'Warning')
- **duration**: Auto-dismiss duration in ms (default: 6000)

#### `info(message: string, title?: string, duration?: number): void`
Display an info alert.
- **message**: The message to display
- **title**: Optional title (default: 'Information')
- **duration**: Auto-dismiss duration in ms (default: 5000)

#### `confirm(message: string, onConfirm: () => void, onCancel?: () => void, title?: string, confirmText?: string, cancelText?: string): void`
Display a confirmation dialog.
- **message**: The confirmation message
- **onConfirm**: Callback when user confirms
- **onCancel**: Optional callback when user cancels
- **title**: Optional title (default: 'Confirm Action')
- **confirmText**: Optional confirm button text (default: 'Confirm')
- **cancelText**: Optional cancel button text (default: 'Cancel')

#### `dismiss(id: string): void`
Manually dismiss a specific alert by ID.

#### `dismissAll(): void`
Dismiss all active alerts.

## Customization

### Colors
Edit the gradient colors in `alert.component.scss`:

```scss
.alert-success {
  &::before {
    background: linear-gradient(135deg, #your-color-1 0%, #your-color-2 100%);
  }
}
```

### Position
Change the position by modifying `.alert-container` in the SCSS:

```scss
.alert-container {
  top: 1.5rem;    // Change vertical position
  right: 1.5rem;  // Change horizontal position
  // Or use 'left' instead of 'right' for left-aligned
}
```

### Duration Defaults
Modify default durations in the service methods:

```typescript
success(message: string, title?: string, duration: number = 3000): void {
  // Change 3000 to your preferred default
}
```

### Animation Speed
Adjust animation timing in the component decorator:

```typescript
animate('300ms ease-out', style({ ... }))
// Change '300ms' to your preferred duration
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT License - feel free to use in your projects!

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
