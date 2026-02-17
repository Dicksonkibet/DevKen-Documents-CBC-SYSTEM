# Permission and Role Seeding Implementation Guide

## Overview
This guide explains how to implement automatic seeding of permissions and roles when a new school registers in your CBC School Management System.

## Architecture

### Flow Diagram
```
School Registration Request
    ↓
1. Create School Entity
    ↓
2. Seed Permissions (Global)
    ↓
3. Seed Default Roles (For This School)
    ↓
4. Assign Permissions to Roles
    ↓
5. Create First Admin User
    ↓
6. Assign SchoolAdmin Role to User
    ↓
7. Generate JWT with Permissions
    ↓
Return Access Token + User Info
```

## Implementation Steps

### Step 1: Add Required Files to Your Project

```
Devken.CBC.SchoolManagement.Domain/
├── Entities/
│   └── Identity/
│       ├── DefaultRoles.cs (NEW)
│       ├── Permission.cs (EXISTING)
│       ├── PermissionKeys.cs (EXISTING)
│       └── PermissionCatalogue.cs (EXISTING)

Devken.CBC.SchoolManagement.Application/
├── Service/
│   ├── PermissionSeedService.cs (NEW)
│   └── AuthService.WithSeeding.cs (UPDATED)
└── Dtos/
    └── AuthDtos.cs (NEW)
```

### Step 2: Update Your Database Context

Ensure your `ApplicationDbContext` includes all necessary DbSets:

```csharp
public class ApplicationDbContext : DbContext
{
    public DbSet<School> Schools { get; set; }
    public DbSet<User> Users { get; set; }
    public DbSet<Role> Roles { get; set; }
    public DbSet<Permission> Permissions { get; set; }
    public DbSet<UserRole> UserRoles { get; set; }
    public DbSet<RolePermission> RolePermissions { get; set; }
    public DbSet<RefreshToken> RefreshTokens { get; set; }

    // ... your DbContext configuration
}
```

### Step 3: Register Services in Program.cs

```csharp
// Add to your Program.cs or Startup.cs

// Register PermissionSeedService
builder.Services.AddScoped<IPermissionSeedService, PermissionSeedService>();

// Register AuthService (if not already registered)
builder.Services.AddScoped<AuthService>();

// Register PasswordHasher
builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();
```

### Step 4: Configure Entity Relationships

Ensure your entities have proper relationships configured:

```csharp
// In ApplicationDbContext.OnModelCreating

protected override void OnModelCreating(ModelBuilder modelBuilder)
{
    base.OnModelCreating(modelBuilder);

    // Permission Configuration
    modelBuilder.Entity<Permission>(entity =>
    {
        entity.HasKey(e => e.Id);
        entity.HasIndex(e => e.Key).IsUnique();
        entity.Property(e => e.Key).IsRequired().HasMaxLength(100);
        entity.Property(e => e.DisplayName).IsRequired().HasMaxLength(200);
        entity.Property(e => e.GroupName).IsRequired().HasMaxLength(100);
    });

    // Role Configuration
    modelBuilder.Entity<Role>(entity =>
    {
        entity.HasKey(e => e.Id);
        entity.HasIndex(e => new { e.Name, e.TenantId }).IsUnique();
        entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
        
        entity.HasOne(e => e.Tenant)
            .WithMany()
            .HasForeignKey(e => e.TenantId)
            .OnDelete(DeleteBehavior.Cascade);
    });

    // UserRole Configuration
    modelBuilder.Entity<UserRole>(entity =>
    {
        entity.HasKey(e => e.Id);
        entity.HasIndex(e => new { e.UserId, e.RoleId }).IsUnique();
        
        entity.HasOne(e => e.User)
            .WithMany(u => u.UserRoles)
            .HasForeignKey(e => e.UserId)
            .OnDelete(DeleteBehavior.Cascade);
            
        entity.HasOne(e => e.Role)
            .WithMany(r => r.UserRoles)
            .HasForeignKey(e => e.RoleId)
            .OnDelete(DeleteBehavior.Cascade);
    });

    // RolePermission Configuration
    modelBuilder.Entity<RolePermission>(entity =>
    {
        entity.HasKey(e => e.Id);
        entity.HasIndex(e => new { e.RoleId, e.PermissionId }).IsUnique();
        
        entity.HasOne(e => e.Role)
            .WithMany(r => r.RolePermissions)
            .HasForeignKey(e => e.RoleId)
            .OnDelete(DeleteBehavior.Cascade);
            
        entity.HasOne(e => e.Permission)
            .WithMany(p => p.RolePermissions)
            .HasForeignKey(e => e.PermissionId)
            .OnDelete(DeleteBehavior.Cascade);
    });
}
```

### Step 5: Create and Run Migration

```bash
# Create migration
dotnet ef migrations add AddPermissionsAndRoles -p Devken.CBC.SchoolManagement.Infrastructure -s Devken.CBC.SchoolManagement.Api

# Update database
dotnet ef database update -p Devken.CBC.SchoolManagement.Infrastructure -s Devken.CBC.SchoolManagement.Api
```

## Default Roles and Permissions

### SchoolAdmin Role
**Full administrative access** - Has ALL permissions:
- All Administration permissions
- All Academic permissions
- All Assessment permissions
- All Finance permissions
- All Curriculum permissions

### Teacher Role
**Academic and curriculum management**:
- Student.Read
- Subject.Read, Class.Read
- Grade.Read, Grade.Write
- Assessment.Read, Assessment.Write
- Report.Read, Report.Write
- LessonPlan.Read, LessonPlan.Write
- Curriculum.Read

### Parent Role
**Read-only access to child's data**:
- Student.Read
- Grade.Read
- Assessment.Read, Report.Read
- Payment.Read, Invoice.Read

### FinanceOfficer Role
**Financial management**:
- Fee.Read, Fee.Write
- Payment.Read, Payment.Write
- Invoice.Read, Invoice.Write
- Student.Read

### Registrar Role
**Student and teacher enrollment**:
- Student.Read, Student.Write, Student.Delete
- Teacher.Read, Teacher.Write
- Class.Read, Class.Write
- Subject.Read
- Report.Read

### HeadTeacher Role
**Senior academic oversight**:
- Student.Read, Teacher.Read
- Subject.Read, Subject.Write
- Class.Read, Class.Write
- Grade.Read, Grade.Write
- Assessment.Read, Assessment.Write, Assessment.Delete
- Report.Read, Report.Write
- Curriculum.Read, Curriculum.Write
- LessonPlan.Read, LessonPlan.Write

### Accountant Role
**Financial reporting**:
- Fee.Read
- Payment.Read
- Invoice.Read
- Student.Read

## Testing the Implementation

### 1. Test School Registration

```http
POST /api/auth/register-school
Content-Type: application/json

{
  "schoolName": "Springfield Elementary",
  "schoolSlug": "springfield-elementary",
  "schoolEmail": "admin@springfield.edu",
  "schoolPhone": "+1234567890",
  "schoolAddress": "123 Main St, Springfield",
  "adminFullName": "Seymour Skinner",
  "adminEmail": "seymour@springfield.edu",
  "adminPhone": "+1234567891",
  "adminPassword": "Admin@123",
  "confirmPassword": "Admin@123"
}
```

Expected Response:
```json
{
  "success": true,
  "message": "School registered successfully",
  "data": {
    "schoolId": "...",
    "accessToken": "...",
    "user": {
      "id": "...",
      "email": "seymour@springfield.edu",
      "fullName": "Seymour Skinner",
      "schoolId": "...",
      "schoolName": "Springfield Elementary",
      "roles": ["SchoolAdmin"],
      "permissions": [
        "School.Read", "School.Write",
        "User.Read", "User.Write", "User.Delete",
        // ... all other permissions
      ]
    }
  }
}
```

### 2. Verify Database Seeding

```sql
-- Check permissions were created
SELECT COUNT(*) FROM Permissions;
-- Should return: 38 (based on PermissionCatalogue.All)

-- Check roles were created for the school
SELECT * FROM Roles WHERE TenantId = @SchoolId;
-- Should return: 7 roles (SchoolAdmin, Teacher, Parent, etc.)

-- Check first admin user has SchoolAdmin role
SELECT 
    u.FullName,
    r.Name AS RoleName,
    COUNT(DISTINCT p.Key) AS PermissionCount
FROM Users u
JOIN UserRoles ur ON u.Id = ur.UserId
JOIN Roles r ON ur.RoleId = r.Id
JOIN RolePermissions rp ON r.Id = rp.RoleId
JOIN Permissions p ON rp.PermissionId = p.Id
WHERE u.Email = 'seymour@springfield.edu'
GROUP BY u.FullName, r.Name;
-- Should show 38 permissions
```

### 3. Test JWT Token Contains Permissions

Decode the JWT token and verify it contains permission claims:

```json
{
  "sub": "user-id",
  "email": "seymour@springfield.edu",
  "name": "Seymour Skinner",
  "userId": "...",
  "tenantId": "...",
  "permission": [
    "School.Read",
    "School.Write",
    "User.Read",
    // ... all permissions
  ],
  "exp": 1234567890,
  "iss": "your-issuer",
  "aud": "your-audience"
}
```

## Adding New Permissions

### Step 1: Add to PermissionKeys.cs
```csharp
public const string AttendanceRead = "Attendance.Read";
public const string AttendanceWrite = "Attendance.Write";
```

### Step 2: Add to PermissionCatalogue.cs
```csharp
(PermissionKeys.AttendanceRead, "View Attendance", "Academic", "Access attendance records"),
(PermissionKeys.AttendanceWrite, "Manage Attendance", "Academic", "Mark and update attendance"),
```

### Step 3: Add to DefaultRoles.cs
```csharp
// In Teacher role, add:
PermissionKeys.AttendanceRead, PermissionKeys.AttendanceWrite,
```

### Step 4: Create Migration
```bash
dotnet ef migrations add AddAttendancePermissions
dotnet ef database update
```

### Step 5: Run Seeding for Existing Schools

For schools already registered, you'll need to:
1. Add new permissions to the Permissions table
2. Assign them to appropriate existing roles

```csharp
// Create a one-time seeding endpoint or console command
public async Task SeedNewPermissionsAsync()
{
    // Add new permissions
    var attendanceReadPerm = new Permission { /* ... */ };
    var attendanceWritePerm = new Permission { /* ... */ };
    
    await _context.Permissions.AddRangeAsync(attendanceReadPerm, attendanceWritePerm);
    
    // Assign to Teacher role for all schools
    var teacherRoles = await _context.Roles
        .Where(r => r.Name == "Teacher")
        .ToListAsync();
    
    foreach (var role in teacherRoles)
    {
        await _context.RolePermissions.AddAsync(new RolePermission
        {
            RoleId = role.Id,
            PermissionId = attendanceReadPerm.Id
        });
        // ... repeat for write permission
    }
    
    await _context.SaveChangesAsync();
}
```

## Security Considerations

1. **Password Requirements**: Enforce strong passwords (8+ chars, uppercase, lowercase, number, special char)
2. **Email Verification**: Consider adding email verification step for production
3. **Rate Limiting**: Implement rate limiting on registration endpoint
4. **Slug Validation**: Ensure school slugs are unique and valid
5. **Transaction Rollback**: All seeding is wrapped in a transaction - if any step fails, everything rolls back
6. **Permission Checks**: Always validate permissions on backend, never trust frontend

## Troubleshooting

### Issue: Permissions not appearing in JWT
**Solution**: Check that permissions are properly loaded in `GetUserPermissionsAsync` and added as claims in `GenerateAccessToken`

### Issue: Duplicate key error during seeding
**Solution**: Check for existing permissions/roles before creating. The seeding service checks for duplicates.

### Issue: Transaction timeout
**Solution**: Increase transaction timeout or optimize seeding process

### Issue: First admin can't log in
**Solution**: Verify password hash, check user's IsActive flag, ensure school slug matches

## Best Practices

1. **Always use transactions** when creating interdependent entities
2. **Log all seeding operations** for debugging and auditing
3. **Use system roles** (IsSystemRole = true) for roles that shouldn't be modified
4. **Validate all input** in DTOs with data annotations
5. **Return consistent response formats** using BaseApiController methods
6. **Include permissions in JWT** for efficient authorization checks
7. **Document all permissions** with clear descriptions

## Next Steps

After implementing seeding:

1. ✅ Update AuthController to inherit from BaseApiController
2. ✅ Implement NavigationService to generate menus based on permissions
3. ✅ Add PermissionGuard to Angular routes
4. ✅ Use HasPermission directive in templates
5. ✅ Add role management UI for creating custom roles
6. ✅ Implement user management with role assignment
