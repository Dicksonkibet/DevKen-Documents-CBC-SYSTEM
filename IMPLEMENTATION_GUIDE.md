# Backend-Driven Navigation System with Role-Based Permissions

## Overview
This system generates navigation menus dynamically from the backend based on user roles and permissions. The menu items are filtered according to what the authenticated user is allowed to access.

## Architecture

### Backend Components

1. **BaseApiController** - Base controller providing common functionality
   - Access to current user ID, tenant ID, email, name
   - Permission checking methods
   - Standardized response methods

2. **NavigationController** - API endpoint for navigation
   - `GET /api/navigation` - Returns menu items based on user permissions
   - `GET /api/navigation/permissions` - Returns user's permission list
   - `GET /api/navigation/check-permission/{key}` - Checks specific permission

3. **INavigationService / NavigationService** - Business logic for menu generation
   - Builds navigation structure based on permissions
   - Supports multiple layout types (default, compact, futuristic, horizontal)
   - Filters menu items based on permission requirements

4. **DTOs**
   - `NavigationResponse` - Contains all layout variations
   - `NavigationItem` - Individual menu item with permissions
   - `NavigationGroup` - Grouping of related items

### Frontend Components

1. **NavigationService (Angular)** - Communicates with backend
   - Fetches navigation from API
   - Retrieves user permissions
   - Checks specific permissions

2. **AuthService (Enhanced)** - Authentication with permission support
   - Stores and manages user permissions
   - Provides permission checking methods
   - Parses permissions from JWT token

3. **PermissionGuard** - Route protection
   - Prevents unauthorized access to routes
   - Supports require-all or require-any logic

4. **HasPermissionDirective** - UI element visibility
   - Shows/hides UI elements based on permissions
   - Supports multiple permission checks

## Implementation Steps

### Backend Setup

#### 1. Add Files to Your Project

```
Devken.CBC.SchoolManagement.Api/
├── Controllers/
│   ├── BaseApiController.cs (NEW)
│   └── NavigationController.cs (NEW)

Devken.CBC.SchoolManagement.Application/
├── Service/
│   ├── INavigationService.cs (NEW)
│   └── NavigationService.cs (NEW)
└── Dtos/
    └── NavigationDtos.cs (NEW)
```

#### 2. Register Services in Program.cs

```csharp
// Add Navigation Service
builder.Services.AddScoped<INavigationService, NavigationService>();
```

#### 3. Update AuthService to Include Permissions in JWT

Ensure your JWT token includes permission claims:

```csharp
private string GenerateAccessToken(User user, List<string> permissions)
{
    var claims = new List<Claim>
    {
        new Claim(CustomClaimTypes.UserId, user.Id.ToString()),
        new Claim(CustomClaimTypes.TenantId, user.TenantId.ToString()),
        new Claim(ClaimTypes.Email, user.Email),
        new Claim(ClaimTypes.Name, user.FullName),
    };

    // Add permissions as claims
    foreach (var permission in permissions)
    {
        claims.Add(new Claim(CustomClaimTypes.Permission, permission));
    }

    // ... rest of token generation
}
```

#### 4. Update AuthController to Inherit from BaseApiController

```csharp
public class AuthController : BaseApiController
{
    // Your existing code
}
```

### Frontend Setup

#### 1. Add Files to Angular Project

```
src/app/
├── core/
│   ├── auth/
│   │   ├── auth.service.ts (UPDATE)
│   │   └── guards/
│   │       ├── permission.guard.ts (NEW)
│   │       └── has-permission.directive.ts (NEW)
│   └── navigation/
│       └── navigation.service.ts (UPDATE)
```

#### 2. Update Environment Configuration

```typescript
// environment.ts
export const environment = {
    production: false,
    apiUrl: 'https://localhost:7001/api', // Your API base URL
};
```

#### 3. Update App Resolver

```typescript
import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { forkJoin, Observable } from 'rxjs';
import { NavigationService } from 'app/core/navigation/navigation.service';
// ... other imports

@Injectable({
    providedIn: 'root',
})
export class InitialDataResolver implements Resolve<any> {
    constructor(
        private _navigationService: NavigationService,
        // ... other services
    ) {}

    resolve(): Observable<any> {
        return forkJoin([
            this._navigationService.get(), // Fetch navigation from backend
            // ... other initial data
        ]);
    }
}
```

#### 4. Remove Mock Navigation API

Remove or disable the NavigationMockApi since we're now using the real backend:

```typescript
// In app.module.ts or wherever mock APIs are registered
// Comment out or remove:
// NavigationMockApi,
```

#### 5. Update Routes with Permission Guards

Use the example in `app.routes.ts` to protect routes with permissions.

## Usage Examples

### Backend - Checking Permissions in Controllers

```csharp
[ApiController]
[Route("api/students")]
public class StudentsController : BaseApiController
{
    [HttpGet]
    [Authorize]
    public IActionResult GetStudents()
    {
        // Automatically checks Student.Read permission via [Authorize] attribute
        // Or manually check:
        if (!HasPermission(PermissionKeys.StudentRead))
        {
            return Forbid();
        }

        // Get current user/tenant info
        var userId = CurrentUserId;
        var tenantId = CurrentTenantId;

        // Your logic here
        return Ok(students);
    }

    [HttpPost]
    [Authorize]
    public IActionResult CreateStudent([FromBody] CreateStudentDto dto)
    {
        // Check multiple permissions
        if (!HasAllPermissions(PermissionKeys.StudentWrite, PermissionKeys.ClassRead))
        {
            return Forbid();
        }

        // Your logic here
        return SuccessResponse(student, "Student created successfully");
    }
}
```

### Frontend - Using Permission Directive

```html
<!-- Show button only if user has Student.Write permission -->
<button *hasPermission="'Student.Write'" (click)="addStudent()">
    Add Student
</button>

<!-- Show section if user has ANY of the permissions -->
<div *hasPermission="['Fee.Read', 'Payment.Read']; requireAll: false">
    Finance Dashboard
</div>

<!-- Show button if user has ALL permissions -->
<button *hasPermission="['Student.Write', 'Student.Delete']; requireAll: true">
    Manage Students
</button>
```

### Frontend - Programmatic Permission Checks

```typescript
export class StudentListComponent {
    constructor(private authService: AuthService) {}

    canEditStudent(): boolean {
        return this.authService.hasPermission('Student.Write');
    }

    canManageAll(): boolean {
        return this.authService.hasAllPermissions([
            'Student.Read',
            'Student.Write',
            'Student.Delete'
        ]);
    }

    showFinanceSection(): boolean {
        return this.authService.hasAnyPermission([
            'Fee.Read',
            'Payment.Read',
            'Invoice.Read'
        ]);
    }
}
```

## Customizing Navigation

### Adding New Menu Items

Edit `NavigationService.cs` and add items to the appropriate section:

```csharp
private NavigationItem BuildAcademicSection(HashSet<string> permissions)
{
    var children = new List<NavigationItem>();

    // Add new menu item
    if (permissions.Contains(PermissionKeys.AttendanceRead))
    {
        children.Add(new NavigationItem
        {
            Id = "academic.attendance",
            Title = "Attendance",
            Type = "basic",
            Icon = "heroicons_outline:clipboard-document-check",
            Link = "/academic/attendance",
            RequiredPermissions = new List<string> { PermissionKeys.AttendanceRead }
        });
    }

    // ... existing items
}
```

### Adding New Permission Groups

1. Add to `PermissionKeys.cs`:
```csharp
public const string AttendanceRead = "Attendance.Read";
public const string AttendanceWrite = "Attendance.Write";
```

2. Add to `PermissionCatalogue.cs`:
```csharp
(PermissionKeys.AttendanceRead, "View Attendance", "Academic", "Access attendance records"),
(PermissionKeys.AttendanceWrite, "Manage Attendance", "Academic", "Mark and update attendance"),
```

3. Update `NavigationService.cs` to include menu items

4. Seed permissions in database during school registration

## Security Considerations

1. **Backend Authorization** - Always validate permissions on the backend, not just frontend
2. **JWT Security** - Keep JWT secret key secure and use strong encryption
3. **HTTPS Only** - Always use HTTPS in production for cookie security
4. **Permission Validation** - Double-check permissions before any sensitive operation
5. **Least Privilege** - Grant users minimum permissions needed for their role

## Testing

### Test Navigation API

```bash
# Get navigation (requires authentication)
curl -X GET https://localhost:7001/api/navigation \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Get user permissions
curl -X GET https://localhost:7001/api/navigation/permissions \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Check specific permission
curl -X GET https://localhost:7001/api/navigation/check-permission/Student.Read \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Troubleshooting

### Navigation Not Showing

1. Check JWT token includes permission claims
2. Verify NavigationService is registered in DI container
3. Check browser console for API errors
4. Verify CORS is configured correctly

### Permission Checks Failing

1. Ensure CustomClaimTypes.Permission is used consistently
2. Check permission keys match exactly (case-sensitive)
3. Verify JWT includes all user permissions
4. Check token hasn't expired

### Routes Not Protected

1. Verify PermissionGuard is in route configuration
2. Check guard is registered in providers
3. Ensure AuthService.getUserPermissions() returns correct data

## Future Enhancements

1. **Dynamic Menu Icons** - Load icons from database
2. **Menu Badges** - Show notification counts on menu items
3. **Favorites** - Allow users to favorite frequently used items
4. **Recent Items** - Track and show recently accessed pages
5. **Search** - Add menu search functionality
6. **Custom Ordering** - Allow users to reorder menu items
7. **Multi-tenancy** - Different menus per tenant/school
