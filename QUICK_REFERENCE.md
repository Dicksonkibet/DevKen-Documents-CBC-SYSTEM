# Quick Reference Guide

## Backend Permission Checking

### Using Attributes (Recommended)

```csharp
// Single permission
[RequirePermission(PermissionKeys.StudentRead)]
public IActionResult GetStudents() { }

// Multiple permissions (ALL required)
[RequirePermission(PermissionKeys.StudentWrite, PermissionKeys.ClassRead)]
public IActionResult CreateStudent() { }

// Multiple permissions (ANY required)
[RequireAnyPermission(PermissionKeys.FeeRead, PermissionKeys.PaymentRead)]
public IActionResult GetFinancialData() { }
```

### Using Base Controller Methods

```csharp
public class MyController : BaseApiController
{
    public IActionResult MyAction()
    {
        // Check single permission
        if (!HasPermission(PermissionKeys.StudentRead))
            return Forbid();

        // Check multiple permissions (ALL)
        if (!HasAllPermissions(PermissionKeys.StudentWrite, PermissionKeys.ClassRead))
            return Forbid();

        // Check multiple permissions (ANY)
        if (!HasAnyPermission(PermissionKeys.FeeRead, PermissionKeys.PaymentRead))
            return Forbid();

        // Get current user info
        var userId = CurrentUserId;
        var tenantId = CurrentTenantId;
        var email = CurrentUserEmail;
        var name = CurrentUserName;
        var permissions = CurrentUserPermissions;

        return Ok();
    }
}
```

### Standardized Responses

```csharp
// Success response
return SuccessResponse(data, "Operation completed");

// Error response
return ErrorResponse("Something went wrong", 400);

// Validation error response
return ValidationErrorResponse(errors);
```

## Frontend Permission Checking

### Template Directives

```html
<!-- Single permission -->
<button *hasPermission="'Student.Write'">Add Student</button>

<!-- Multiple permissions (ALL required) -->
<button *hasPermission="['Student.Write', 'Class.Read']; requireAll: true">
    Create & Assign Student
</button>

<!-- Multiple permissions (ANY required) -->
<div *hasPermission="['Fee.Read', 'Payment.Read']; requireAll: false">
    Finance Dashboard
</div>
```

### TypeScript Permission Checks

```typescript
export class MyComponent {
    constructor(private authService: AuthService) {}

    canEdit(): boolean {
        return this.authService.hasPermission('Student.Write');
    }

    canManageAll(): boolean {
        return this.authService.hasAllPermissions([
            'Student.Read',
            'Student.Write',
            'Student.Delete'
        ]);
    }

    hasFinanceAccess(): boolean {
        return this.authService.hasAnyPermission([
            'Fee.Read',
            'Payment.Read',
            'Invoice.Read'
        ]);
    }

    getUserPermissions(): string[] {
        return this.authService.getUserPermissions();
    }
}
```

### Route Guards

```typescript
{
    path: 'students',
    canActivate: [PermissionGuard],
    data: {
        permissions: ['Student.Read'],
        requireAll: true  // default: true
    },
    loadChildren: () => import('./students/students.module')
}
```

## Permission Keys Reference

### Administration
- `School.Read` - View school settings
- `School.Write` - Edit school settings
- `User.Read` - View users
- `User.Write` - Create/edit users
- `User.Delete` - Delete users
- `Role.Read` - View roles
- `Role.Write` - Create/edit roles
- `Role.Delete` - Delete roles

### Academic
- `Student.Read` - View students
- `Student.Write` - Manage students
- `Student.Delete` - Delete students
- `Teacher.Read` - View teachers
- `Teacher.Write` - Manage teachers
- `Teacher.Delete` - Delete teachers
- `Subject.Read` - View subjects
- `Subject.Write` - Manage subjects
- `Class.Read` - View classes
- `Class.Write` - Manage classes
- `Grade.Read` - View grades
- `Grade.Write` - Manage grades

### Assessment
- `Assessment.Read` - View assessments
- `Assessment.Write` - Manage assessments
- `Assessment.Delete` - Delete assessments
- `Report.Read` - View reports
- `Report.Write` - Generate reports

### Finance
- `Fee.Read` - View fees
- `Fee.Write` - Manage fees
- `Payment.Read` - View payments
- `Payment.Write` - Record payments
- `Invoice.Read` - View invoices
- `Invoice.Write` - Generate invoices

### Curriculum
- `Curriculum.Read` - View curriculum
- `Curriculum.Write` - Manage curriculum
- `LessonPlan.Read` - View lesson plans
- `LessonPlan.Write` - Create lesson plans

## Common Patterns

### Controller Pattern
```csharp
[ApiController]
[Route("api/[controller]")]
[Authorize]
[RequirePermission(PermissionKeys.StudentRead)]
public class StudentsController : BaseApiController
{
    [HttpGet]
    public IActionResult GetAll() { } // Needs Student.Read

    [HttpPost]
    [RequirePermission(PermissionKeys.StudentWrite)]
    public IActionResult Create() { } // Needs Student.Write

    [HttpDelete("{id}")]
    [RequirePermission(PermissionKeys.StudentDelete)]
    public IActionResult Delete(Guid id) { } // Needs Student.Delete
}
```

### Component Pattern
```typescript
export class StudentListComponent implements OnInit {
    canEdit = false;
    canDelete = false;

    constructor(private authService: AuthService) {}

    ngOnInit(): void {
        this.canEdit = this.authService.hasPermission('Student.Write');
        this.canDelete = this.authService.hasPermission('Student.Delete');
    }
}
```

## API Endpoints

### Navigation
- `GET /api/navigation` - Get menu items
- `GET /api/navigation/permissions` - Get user permissions
- `GET /api/navigation/check-permission/{key}` - Check permission

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/change-password` - Change password

## Troubleshooting

### Permission Check Fails
1. Verify permission exists in PermissionKeys
2. Check JWT token includes permission claim
3. Ensure permission is assigned to user's role
4. Clear browser cache and re-login

### Navigation Not Showing
1. Check browser console for errors
2. Verify API endpoint returns data
3. Check CORS configuration
4. Ensure NavigationService is registered

### Routes Not Protected
1. Add PermissionGuard to route
2. Specify required permissions in route data
3. Verify guard is imported in module
4. Check AuthService returns correct permissions
